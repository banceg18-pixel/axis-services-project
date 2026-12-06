<?php

namespace App\Domain\Billing;

use Illuminate\Support\Facades\DB;

/**
 * Numéros de facture séquentiels par année : KSA-2026-000001 (live), KSA-TEST-2026-000001 (test).
 * L'incrément est atomique (INSERT … ON CONFLICT … RETURNING), sûr en concurrence.
 */
final class InvoiceNumberGenerator
{
    public function next(string $mode, int $year): string
    {
        $series = "{$mode}-{$year}";
        $row = DB::selectOne(
            'INSERT INTO invoice_number_sequences (series, last_value) VALUES (?, 1)
             ON CONFLICT (series) DO UPDATE SET last_value = invoice_number_sequences.last_value + 1
             RETURNING last_value',
            [$series],
        );

        $prefix = $mode === 'live' ? 'KSA' : 'KSA-TEST';

        return sprintf('%s-%d-%06d', $prefix, $year, $row->last_value);
    }
}
