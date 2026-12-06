<?php

namespace App\Domain\Developer;

use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * Erreur d'API au format Kassa : {"error": {"type", "code", "message", "param"?}}.
 * Rendue par le gestionnaire centralisé (bootstrap/app.php).
 */
final class ApiException extends HttpException
{
    public function __construct(
        int $status,
        public readonly string $type,
        public readonly string $errorCode,
        string $message,
        public readonly ?string $param = null,
        array $headers = [],
    ) {
        parent::__construct($status, $message, null, $headers);
    }

    public static function authentication(string $code, string $message): self
    {
        return new self(401, 'authentication_error', $code, $message);
    }

    public static function permission(string $code, string $message): self
    {
        return new self(403, 'permission_error', $code, $message);
    }

    public static function invalidRequest(int $status, string $code, string $message, ?string $param = null): self
    {
        return new self($status, 'invalid_request_error', $code, $message, $param);
    }
}
