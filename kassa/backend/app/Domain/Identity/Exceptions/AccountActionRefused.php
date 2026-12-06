<?php

namespace App\Domain\Identity\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/** Action refusée dans l'espace compte (onboarding, portefeuilles), avec statut HTTP et code stable. */
final class AccountActionRefused extends RuntimeException
{
    public function __construct(string $message, public readonly string $errorCode, public readonly int $status = 422)
    {
        parent::__construct($message);
    }

    public function render(): JsonResponse
    {
        return response()->json(['message' => $this->getMessage(), 'code' => $this->errorCode], $this->status);
    }
}
