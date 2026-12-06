<?php

namespace App\Http\Middleware;

use App\Domain\Developer\ApiException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Console d'administration : ->middleware('kassa.admin:merchants.manage').
 * Exige un membre du staff, avec double authentification confirmée et la permission demandée.
 */
final class EnsureAdminPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $allowlist = config('kassa_developer.admin.ip_allowlist', []);
        if ($allowlist !== [] && ! in_array($request->ip(), $allowlist, true)) {
            throw ApiException::permission('ip_not_allowed', 'Accès à l\'administration refusé depuis cette adresse.');
        }

        $user = $request->user();
        if (! $user) {
            throw ApiException::authentication('unauthenticated', 'Authentification requise.');
        }
        // Lecture directe : un modèle créé sans rechargement n'a pas la valeur par défaut de la colonne.
        if (! ($user->getAttributes()['is_staff'] ?? false)) {
            throw ApiException::permission('not_staff', 'Accès réservé à l\'équipe Kassa.');
        }
        if (! $user->hasTwoFactorEnabled()) {
            throw ApiException::permission('two_factor_required', 'Activez la double authentification pour accéder à l\'administration.');
        }
        if (! $user->hasAdminPermission($permission)) {
            throw ApiException::permission('insufficient_permission', 'Votre rôle ne permet pas cette action.');
        }

        return $next($request);
    }
}
