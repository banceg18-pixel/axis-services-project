<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\StaffService;
use App\Enums\AdminPermission;
use App\Http\Controllers\Controller;
use App\Models\AdminRole;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

final class StaffController extends Controller
{
    public function __construct(private readonly StaffService $staff) {}

    public function index(): JsonResponse
    {
        StaffService::ensureRoles();

        return response()->json([
            'data' => User::where('is_staff', true)->with('adminRole')->orderBy('name')->get()->map(fn (User $u) => $this->present($u)),
            'roles' => AdminRole::orderBy('key')->get(['key', 'name', 'permissions']),
        ]);
    }

    /** Donne un rôle d'administration à un compte existant (l'utilisateur doit déjà avoir un compte Kassa). */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', Rule::exists('users', 'email')],
            'role' => ['required', Rule::in(array_keys(AdminPermission::roles()))],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $user = User::where('email', $data['email'])->firstOrFail();
        abort_if($user->is_staff, 409, 'Ce compte fait déjà partie de l\'équipe.');

        return response()->json(['data' => $this->present($this->staff->grant($user, $data['role'], $data['reason'], $request->user())->load('adminRole'))], 201);
    }

    /** Change le rôle (role) ou retire de l'équipe (remove: true). */
    public function update(Request $request, string $id): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required_without:remove', Rule::in(array_keys(AdminPermission::roles()))],
            'remove' => ['sometimes', 'accepted'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $user = User::where('is_staff', true)->findOrFail($id);

        $user = ! empty($data['remove'])
            ? $this->staff->revoke($user, $data['reason'], $request->user())
            : $this->staff->grant($user, $data['role'], $data['reason'], $request->user());

        return response()->json(['data' => $this->present($user->load('adminRole'))]);
    }

    private function present(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'is_staff' => $user->is_staff,
            'role' => $user->adminRole?->key,
            'two_factor_enabled' => $user->hasTwoFactorEnabled(),
        ];
    }
}
