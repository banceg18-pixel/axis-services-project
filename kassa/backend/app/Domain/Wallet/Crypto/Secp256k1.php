<?php

namespace App\Domain\Wallet\Crypto;

use Brick\Math\BigInteger;
use InvalidArgumentException;

/**
 * Courbe secp256k1 (TRON, Ethereum, Bitcoin) implémentée avec brick/math, sans extension gmp.
 * Sert uniquement à VÉRIFIER des signatures (récupération de clé publique) : Kassa ne détient
 * et ne manipule aucune clé privée de commerçant.
 *
 * Points en coordonnées jacobiennes [X, Y, Z] (null = point à l'infini) pour éviter une
 * inversion modulaire à chaque opération.
 */
final class Secp256k1
{
    private static ?BigInteger $p = null;

    private static ?BigInteger $n = null;

    /** @var array{0: BigInteger, 1: BigInteger}|null */
    private static ?array $g = null;

    public static function p(): BigInteger
    {
        return self::$p ??= BigInteger::fromBase('FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F', 16);
    }

    public static function n(): BigInteger
    {
        return self::$n ??= BigInteger::fromBase('FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141', 16);
    }

    /** @return array{0: BigInteger, 1: BigInteger} */
    public static function g(): array
    {
        return self::$g ??= [
            BigInteger::fromBase('79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798', 16),
            BigInteger::fromBase('483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8', 16),
        ];
    }

    /**
     * Récupère la clé publique (x, y affines) ayant produit la signature (r, s) du condensé $hash.
     * $recoveryId : 0 ou 1 (parité de y de R).
     *
     * @return array{0: BigInteger, 1: BigInteger}
     */
    public static function recoverPublicKey(BigInteger $hash, BigInteger $r, BigInteger $s, int $recoveryId): array
    {
        $n = self::n();
        $p = self::p();

        if ($r->isLessThan(1) || $r->isGreaterThanOrEqualTo($n) || $s->isLessThan(1) || $s->isGreaterThanOrEqualTo($n)) {
            throw new InvalidArgumentException('Signature hors domaine.');
        }
        if ($recoveryId !== 0 && $recoveryId !== 1) {
            throw new InvalidArgumentException('Identifiant de récupération non pris en charge.');
        }

        // R = (r, y) avec y² = r³ + 7 ; p ≡ 3 (mod 4) donc y = α^((p+1)/4).
        $alpha = $r->power(3)->plus(7)->mod($p);
        $beta = $alpha->modPow($p->plus(1)->dividedBy(4), $p);
        if (! $beta->power(2)->mod($p)->isEqualTo($alpha)) {
            throw new InvalidArgumentException('Signature invalide : point R absent de la courbe.');
        }
        $y = ($beta->isOdd() === ($recoveryId === 1)) ? $beta : $p->minus($beta);

        // Q = r⁻¹ (s·R − e·G)
        $rInv = $r->modInverse($n);
        $u1 = $n->minus($hash->mod($n))->multipliedBy($rInv)->mod($n);
        $u2 = $s->multipliedBy($rInv)->mod($n);

        $q = self::add(self::multiply($u1, self::g()), self::multiply($u2, [$r, $y]));
        if ($q === null) {
            throw new InvalidArgumentException('Signature invalide : clé publique à l\'infini.');
        }

        return self::toAffine($q);
    }

    /**
     * k·P en coordonnées affines entrantes, jacobiennes sortantes.
     *
     * @param  array{0: BigInteger, 1: BigInteger}  $point
     * @return array{0: BigInteger, 1: BigInteger, 2: BigInteger}|null
     */
    public static function multiply(BigInteger $k, array $point): ?array
    {
        $result = null;
        $addend = [$point[0], $point[1], BigInteger::one()];
        $bits = $k->mod(self::n())->toBase(2);

        for ($i = strlen($bits) - 1; $i >= 0; $i--) {
            if ($bits[$i] === '1') {
                $result = self::add($result, $addend);
            }
            $addend = self::double($addend);
        }

        return $result;
    }

    /**
     * @param  array{0: BigInteger, 1: BigInteger, 2: BigInteger}  $point
     * @return array{0: BigInteger, 1: BigInteger}
     */
    public static function toAffine(array $point): array
    {
        $p = self::p();
        $zInv = $point[2]->modInverse($p);
        $zInv2 = $zInv->power(2)->mod($p);

        return [
            $point[0]->multipliedBy($zInv2)->mod($p),
            $point[1]->multipliedBy($zInv2)->multipliedBy($zInv)->mod($p),
        ];
    }

    /**
     * @param  array{0: BigInteger, 1: BigInteger, 2: BigInteger}|null  $point
     * @return array{0: BigInteger, 1: BigInteger, 2: BigInteger}|null
     */
    private static function double(?array $point): ?array
    {
        if ($point === null || $point[1]->isZero()) {
            return null;
        }
        $p = self::p();
        [$x, $y, $z] = $point;

        $y2 = $y->power(2)->mod($p);
        $s = $x->multipliedBy($y2)->multipliedBy(4)->mod($p);
        $m = $x->power(2)->multipliedBy(3)->mod($p);
        $x3 = $m->power(2)->minus($s->multipliedBy(2))->mod($p);
        $y3 = $m->multipliedBy($s->minus($x3))->minus($y2->power(2)->multipliedBy(8))->mod($p);
        $z3 = $y->multipliedBy($z)->multipliedBy(2)->mod($p);

        return [$x3, $y3, $z3];
    }

    /**
     * @param  array{0: BigInteger, 1: BigInteger, 2: BigInteger}|null  $a
     * @param  array{0: BigInteger, 1: BigInteger, 2: BigInteger}|null  $b
     * @return array{0: BigInteger, 1: BigInteger, 2: BigInteger}|null
     */
    private static function add(?array $a, ?array $b): ?array
    {
        if ($a === null) {
            return $b;
        }
        if ($b === null) {
            return $a;
        }
        $p = self::p();
        [$x1, $y1, $z1] = $a;
        [$x2, $y2, $z2] = $b;

        $z1s = $z1->power(2)->mod($p);
        $z2s = $z2->power(2)->mod($p);
        $u1 = $x1->multipliedBy($z2s)->mod($p);
        $u2 = $x2->multipliedBy($z1s)->mod($p);
        $s1 = $y1->multipliedBy($z2s)->multipliedBy($z2)->mod($p);
        $s2 = $y2->multipliedBy($z1s)->multipliedBy($z1)->mod($p);

        if ($u1->isEqualTo($u2)) {
            return $s1->isEqualTo($s2) ? self::double($a) : null;
        }

        $h = $u2->minus($u1)->mod($p);
        $r = $s2->minus($s1)->mod($p);
        $h2 = $h->power(2)->mod($p);
        $h3 = $h2->multipliedBy($h)->mod($p);
        $u1h2 = $u1->multipliedBy($h2)->mod($p);

        $x3 = $r->power(2)->minus($h3)->minus($u1h2->multipliedBy(2))->mod($p);
        $y3 = $r->multipliedBy($u1h2->minus($x3))->minus($s1->multipliedBy($h3))->mod($p);
        $z3 = $h->multipliedBy($z1)->multipliedBy($z2)->mod($p);

        return [$x3, $y3, $z3];
    }
}
