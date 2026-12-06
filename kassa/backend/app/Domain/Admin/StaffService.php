<?php

namespace App\Domain\Admin;

use App\Domain\Audit\AuditLogger;
use App\Enums\AdminPermission;
use App\Models\AdminRole;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** Gestion de l'équipe Kassa : attribution, changement et retrait de rôle. Le dernier super administrateur est protégé. */
final class StaffService
{
    public function __construct(private readonly AuditLogger $audit) {}

    /** Crée les rôles standard s'ils n'existent pas (permissions à jour). */
    public static function ensureRoles(): void
    {
        foreach (AdminPermission::roles() as $key => $role) {
            AdminRole::updateOrCreate(['key' => $key], ['name' => $role['name'], 'permissions' => $role['permissions']]);
        }
    }

    public function grant(User $user, string $roleKey, string $reason, User $by): User
    {
        self::ensureRoles();
        $role = AdminRole::where('key', $roleKey)->firstOrFail();

        return DB::transaction(function () use ($user, $role, $reason, $by) {
            $before = ['is_staff' => $user->is_staff, 'admin_role_id' => $user->admin_role_id];
            $this->guardLastSuperAdmin($user, $role->key);
            $user->forceFill(['is_staff' => true, 'admin_role_id' => $role->id])->save();
            $this->audit->record('staff.role_granted', $user, $reason, $before, ['is_staff' => true, 'role' => $role->key], null, 'admin', $by->id);

            return $user;
        });
    }

    public function revoke(User $user, string $reason, User $by): User
    {
        return DB::transaction(function () use ($user, $reason, $by) {
            $this->guardLastSuperAdmin($user, null);
            $before = ['is_staff' => $user->is_staff, 'admin_role_id' => $user->admin_role_id];
            $user->forceFill(['is_staff' => false, 'admin_role_id' => null])->save();
            $this->audit->record('staff.revoked', $user, $reason, $before, ['is_staff' => false], null, 'admin', $by->id);

            return $user;
        });
    }

    private function guardLastSuperAdmin(User $user, ?string $newRoleKey): void
    {
        if ($newRoleKey === 'super_admin' || ! $user->is_staff) {
            return;
        }

        $superRoleId = AdminRole::where('key', 'super_admin')->value('id');
        if ($superRoleId === null || $user->admin_role_id !== $superRoleId) {
            return;
        }

        $others = User::where('is_staff', true)->where('admin_role_id', $superRoleId)->whereKeyNot($user->id)->lockForUpdate()->pluck('id');
        if ($others->isEmpty()) {
            throw ValidationException::withMessages(['role' => 'Impossible de retirer le dernier super administrateur.']);
        }
    }
}
