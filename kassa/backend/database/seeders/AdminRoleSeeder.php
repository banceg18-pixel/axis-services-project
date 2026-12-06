<?php

namespace Database\Seeders;

use App\Enums\AdminPermission;
use App\Models\AdminRole;
use Illuminate\Database\Seeder;

/** Rôles de la console d'administration (idempotent : met à jour les permissions existantes). */
class AdminRoleSeeder extends Seeder
{
    public function run(): void
    {
        foreach (AdminPermission::roles() as $key => $role) {
            AdminRole::updateOrCreate(['key' => $key], ['name' => $role['name'], 'permissions' => $role['permissions']]);
        }
    }
}
