<?php

namespace App\Domain\Developer;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * Format d'erreur unique des routes /api/* :
 * {"error": {"type", "code", "message", "param"?, "errors"?}, "errors"?: {...}, "request_id"}.
 * La clé « errors » de premier niveau est conservée pour les erreurs de validation (compatibilité Laravel).
 */
final class ErrorResponse
{
    private const TYPES = [
        400 => ['invalid_request_error', 'bad_request'],
        401 => ['authentication_error', 'unauthenticated'],
        403 => ['permission_error', 'forbidden'],
        404 => ['invalid_request_error', 'resource_missing'],
        405 => ['invalid_request_error', 'method_not_allowed'],
        409 => ['invalid_request_error', 'conflict'],
        419 => ['authentication_error', 'csrf_token_mismatch'],
        422 => ['invalid_request_error', 'unprocessable'],
        429 => ['rate_limit_error', 'rate_limited'],
    ];

    public static function render(Throwable $e, Request $request): JsonResponse
    {
        $headers = [];
        $param = null;
        $errors = null;

        if ($e instanceof ApiException) {
            [$status, $type, $code, $message, $param] = [$e->getStatusCode(), $e->type, $e->errorCode, $e->getMessage(), $e->param];
            $headers = $e->getHeaders();
        } elseif ($e instanceof ValidationException) {
            $status = $e->status;
            $errors = $e->errors();
            $type = 'invalid_request_error';
            $code = 'validation_failed';
            $param = array_key_first($errors);
            $message = $e->getMessage();
        } elseif ($e instanceof AuthenticationException) {
            [$status, $type, $code, $message] = [401, 'authentication_error', 'unauthenticated', 'Authentification requise.'];
        } elseif ($e instanceof AuthorizationException) {
            [$status, $type, $code, $message] = [403, 'permission_error', 'forbidden', $e->getMessage() ?: 'Action non autorisée.'];
        } elseif ($e instanceof ModelNotFoundException) {
            [$status, $type, $code, $message] = [404, 'invalid_request_error', 'resource_missing', 'Ressource introuvable.'];
        } elseif ($e instanceof HttpExceptionInterface) {
            $status = $e->getStatusCode();
            [$type, $code] = self::TYPES[$status] ?? ($status >= 500 ? ['api_error', 'server_error'] : ['invalid_request_error', 'http_'.$status]);
            // 404 : message générique (le message Laravel nomme le modèle interne).
            $message = $status === 404 || $e->getMessage() === '' ? self::defaultMessage($status) : $e->getMessage();
            $headers = $e->getHeaders();
        } else {
            $status = 500;
            $type = 'api_error';
            $code = 'server_error';
            $message = config('app.debug') ? $e->getMessage() : 'Erreur interne. Réessayez plus tard.';
        }

        $requestId = $request->attributes->get('request_id');
        $error = array_filter(
            ['type' => $type, 'code' => $code, 'message' => $message, 'param' => $param, 'errors' => $errors],
            fn ($v) => $v !== null,
        );

        $body = ['error' => $error];
        if ($errors !== null) {
            $body['errors'] = $errors;
            $body['message'] = $message;
        }
        if ($requestId) {
            $body['request_id'] = $requestId;
            $headers['X-Request-Id'] = $requestId;
        }

        return new JsonResponse($body, $status, $headers);
    }

    private static function defaultMessage(int $status): string
    {
        return match ($status) {
            404 => 'Ressource introuvable.',
            405 => 'Méthode non autorisée.',
            419 => 'Jeton CSRF expiré. Rechargez la page.',
            429 => 'Trop de requêtes. Réessayez plus tard.',
            default => $status >= 500 ? 'Erreur interne. Réessayez plus tard.' : 'Requête refusée.',
        };
    }
}
