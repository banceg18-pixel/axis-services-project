<?php

namespace App\Http\Middleware;

use App\Support\CurrentBusiness;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Espace commerçant (session) : rattache l'entreprise de l'utilisateur au contexte.
 * Le mode est choisi par l'en-tête X-Kassa-Mode (test par défaut) ; « live » exige un e-mail vérifié.
 */
final class ResolveSessionBusiness
{
    public function __construct(private readonly CurrentBusiness $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $this->context->user = $user;
        $this->context->business = $user?->currentBusiness();

        $mode = $request->header('X-Kassa-Mode', 'test');
        if (! in_array($mode, ['test', 'live'], true)) {
            abort(422, 'Mode invalide.');
        }
        if ($mode === 'live' && ! $user?->hasVerifiedEmail()) {
            abort(403, 'Vérifiez votre adresse e-mail avant d\'utiliser le mode production.');
        }
        $this->context->mode = $mode;

        return $next($request);
    }
}
