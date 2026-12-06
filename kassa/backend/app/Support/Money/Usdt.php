<?php

namespace App\Support\Money;

use Brick\Math\BigDecimal;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;
use InvalidArgumentException;

/**
 * Conversions USDT exactes. Toute la plateforme manipule des unités de base
 * (1 USDT = 10^6 unités) sous forme de BigInteger ou de chaîne d'entiers ; jamais de float.
 */
final class Usdt
{
    public const DECIMALS = 6;

    /** "100.5" ou "100,5" → BigInteger(100500000). Refuse plus de 6 décimales. */
    public static function toUnits(string $amount): BigInteger
    {
        $normalized = str_replace(',', '.', trim($amount));

        if (! preg_match('/^\d+(\.\d{1,'.self::DECIMALS.'})?$/', $normalized)) {
            throw new InvalidArgumentException("Montant USDT invalide : « {$amount} ».");
        }

        return BigDecimal::of($normalized)->withPointMovedRight(self::DECIMALS)->toBigInteger();
    }

    /** BigInteger|string d'unités → "100.500000" (format de l'API, point décimal). */
    public static function fromUnits(BigInteger|string|int $units): string
    {
        return (string) BigDecimal::ofUnscaledValue(self::units($units), self::DECIMALS);
    }

    public static function units(BigInteger|string|int $units): BigInteger
    {
        return $units instanceof BigInteger ? $units : BigInteger::of((string) $units);
    }

    /** Pourcentage en points de base, arrondi au demi supérieur sur l'unité. */
    public static function applyBps(BigInteger|string $base, int $bps): BigInteger
    {
        return BigDecimal::of(self::units($base))
            ->multipliedBy($bps)
            ->dividedBy(10000, 0, RoundingMode::HalfUp)
            ->toBigInteger();
    }

    /** Représentation JSON standard d'un montant : chaîne décimale + unités. */
    public static function json(BigInteger|string|int $units): array
    {
        return ['amount' => self::fromUnits($units), 'amount_units' => (string) self::units($units)];
    }
}
