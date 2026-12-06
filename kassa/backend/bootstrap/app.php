<?php

use App\Domain\Developer\ApiException;
use App\Domain\Developer\ErrorResponse;
use App\Domain\Developer\Http\AssignRequestId;
use App\Http\Middleware\AuthenticateApiKey;
use App\Http\Middleware\EnforceIdempotency;
use App\Http\Middleware\EnsureAdminPermission;
use App\Http\Middleware\ResolveSessionBusiness;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Session SPA Sanctum (cookie + CSRF) pour le frontend de même site.
        $middleware->statefulApi();

        // Identifiant de requête (X-Request-Id) dans les journaux et les réponses.
        $middleware->prepend(AssignRequestId::class);

        $middleware->alias([
            'kassa.business' => ResolveSessionBusiness::class,
            'kassa.apikey' => AuthenticateApiKey::class,
            'kassa.admin' => EnsureAdminPermission::class,
            'kassa.idempotent' => EnforceIdempotency::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Format d'erreur unique de l'API : {"error": {"type", "code", "message", "param"?}} (+ "errors" en validation).
        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $e instanceof HttpResponseException && ($request->is('api/*') || $request->expectsJson())) {
                return ErrorResponse::render($e, $request);
            }

            return null;
        });

        // Erreurs métier attendues : pas de bruit dans les journaux.
        $exceptions->dontReport([ApiException::class]);
    })->create();
