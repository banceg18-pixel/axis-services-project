<?php

use App\Models\CompanyProfile;

if (! function_exists('format_price')) {
    /**
     * Formate un montant à la française : 6 504,00 (espace milliers, virgule décimale).
     */
    function format_price(float|int|string|null $amount): string
    {
        return number_format((float) $amount, 2, ',', ' ');
    }
}

if (! function_exists('active_company')) {
    /** Société actuellement active (mémorisée le temps de la requête). */
    function active_company(): ?CompanyProfile
    {
        return once(fn () => CompanyProfile::active());
    }
}
