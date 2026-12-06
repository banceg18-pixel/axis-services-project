<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Données de référence uniquement (rôles d'administration). Aucun compte n'est créé ici :
 * le premier administrateur se crée avec une commande interactive dédiée.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(AdminRoleSeeder::class);
    }
}
