<?php

namespace App\Console\Commands;

use App\Domain\Admin\StaffService;
use App\Domain\Audit\AuditLogger;
use App\Enums\AdminPermission;
use App\Models\AdminRole;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

/**
 * Création sécurisée d'un administrateur (premier super administrateur compris).
 * Interactif ; le mot de passe est saisi masqué et jamais affiché. L'administrateur devra activer
 * la double authentification avant d'accéder à la console.
 */
final class CreateAdmin extends Command
{
    protected $signature = 'kassa:create-admin
        {--name= : Nom affiché}
        {--email= : Adresse e-mail}
        {--role=super_admin : Rôle (super_admin, operations, finance, support, read_only)}';

    protected $description = 'Crée un compte administrateur Kassa (ou donne un rôle à un compte existant)';

    public function handle(AuditLogger $audit): int
    {
        if (! $this->input->isInteractive()) {
            if ($this->laravel->isProduction()) {
                $this->error('Mode non interactif interdit en production : lancez la commande dans un terminal.');

                return self::FAILURE;
            }
            if (! $this->option('name') || ! $this->option('email') || ! env('KASSA_ADMIN_PASSWORD')) {
                $this->error('Mode non interactif : --name, --email et la variable KASSA_ADMIN_PASSWORD sont requis.');

                return self::FAILURE;
            }
        }

        $role = (string) $this->option('role');
        if (! array_key_exists($role, AdminPermission::roles())) {
            $this->error('Rôle inconnu : '.$role);

            return self::FAILURE;
        }

        $email = strtolower(trim((string) ($this->option('email') ?: $this->ask('Adresse e-mail'))));
        if (Validator::make(['email' => $email], ['email' => ['required', 'email']])->fails()) {
            $this->error('Adresse e-mail invalide.');

            return self::FAILURE;
        }

        $existing = User::where('email', $email)->first();
        if ($existing?->is_staff) {
            $this->error('Ce compte fait déjà partie de l\'équipe Kassa.');

            return self::FAILURE;
        }

        if ($existing) {
            if ($this->input->isInteractive() && ! $this->confirm("Un compte existe pour {$email}. Lui donner le rôle « {$role} » ?")) {
                return self::FAILURE;
            }
            $user = $existing;
        } else {
            $name = (string) ($this->option('name') ?: $this->ask('Nom'));
            $password = $this->input->isInteractive() ? (string) $this->secret('Mot de passe (12 caractères minimum)') : (string) env('KASSA_ADMIN_PASSWORD');
            if ($this->input->isInteractive() && $password !== (string) $this->secret('Confirmez le mot de passe')) {
                $this->error('Les mots de passe ne correspondent pas.');

                return self::FAILURE;
            }

            $validator = Validator::make(['name' => $name, 'password' => $password], [
                'name' => ['required', 'string', 'max:100'],
                'password' => ['required', Password::min(12)->letters()->numbers()],
            ]);
            if ($validator->fails()) {
                foreach ($validator->errors()->all() as $message) {
                    $this->error($message);
                }

                return self::FAILURE;
            }

            $user = new User(['name' => $name, 'email' => $email, 'password' => $password]);
            $user->forceFill(['email_verified_at' => now()]);
        }

        DB::transaction(function () use ($user, $role, $audit) {
            StaffService::ensureRoles();
            $user->forceFill(['is_staff' => true, 'admin_role_id' => AdminRole::where('key', $role)->value('id')])->save();
            $audit->record('staff.created_via_cli', $user, 'Commande kassa:create-admin', null, ['email' => $user->email, 'role' => $role], null, 'system', null);
        });

        $this->info("Administrateur {$user->email} prêt (rôle : {$role}).");
        $this->line('Il devra activer la double authentification avant d\'accéder à la console d\'administration.');

        return self::SUCCESS;
    }
}
