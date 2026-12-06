<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Http\Resources\Account\BusinessResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class MeController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user()->loadMissing('adminRole');
        $business = $user->currentBusiness();

        return response()->json(['data' => [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'email_verified' => $user->hasVerifiedEmail(),
                'two_factor_enabled' => $user->hasTwoFactorEnabled(),
                'is_staff' => $user->is_staff,
                'admin_role' => $user->adminRole?->key,
                'admin_permissions' => $user->is_staff ? ($user->adminRole?->permissions ?? []) : [],
                'requires_two_factor_setup' => $user->requiresTwoFactorSetup(),
            ],
            'business' => $business ? new BusinessResource($business) : null,
            'membership_role' => $business ? $user->membershipRole($business) : null,
        ]]);
    }

    /**
     * Déconnecte toutes les autres sessions (les sessions Redis ne sont pas listables proprement :
     * le changement d'empreinte du mot de passe les invalide via le middleware AuthenticateSession de Sanctum).
     */
    public function logoutOtherDevices(Request $request): JsonResponse
    {
        $request->validate(['password' => ['required', 'string']]);

        if (! Auth::guard('web')->validate(['email' => $request->user()->email, 'password' => $request->input('password')])) {
            throw ValidationException::withMessages(['password' => 'Mot de passe incorrect.']);
        }

        Auth::guard('web')->logoutOtherDevices($request->input('password'));

        return response()->json(['message' => 'Les autres sessions ont été déconnectées.']);
    }

    public function notificationPreferences(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->preferences($request->user())]);
    }

    public function updateNotificationPreferences(Request $request): JsonResponse
    {
        $keys = array_keys(config('kassa_accounts.notification_defaults'));
        $rules = collect($keys)->mapWithKeys(fn ($key) => [$key => ['sometimes', 'boolean']])->all();
        $data = $request->validate($rules);

        $user = $request->user();
        $user->update(['notification_preferences' => array_merge($this->preferences($user), $data)]);

        return response()->json(['data' => $this->preferences($user)]);
    }

    /** @return array<string, bool> */
    private function preferences(User $user): array
    {
        $defaults = config('kassa_accounts.notification_defaults');

        return array_intersect_key(array_merge($defaults, $user->notification_preferences ?? []), $defaults);
    }
}
