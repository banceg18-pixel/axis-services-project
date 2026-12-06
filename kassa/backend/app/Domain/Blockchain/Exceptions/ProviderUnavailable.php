<?php

namespace App\Domain\Blockchain\Exceptions;

use RuntimeException;

/** Fournisseur absent, non configuré ou en panne : la vérification doit être retentée, jamais présumée réussie. */
final class ProviderUnavailable extends RuntimeException {}
