<?php

namespace Tests\Unit\Accounts\Support;

use App\Domain\Wallet\Crypto\Secp256k1;
use App\Domain\Wallet\Crypto\TronMessageSignature;
use App\Domain\Wallet\TronAddress;
use Brick\Math\BigInteger;

/**
 * Portefeuille de test : génère une clé éphémère et signe comme TronLink (signMessageV2).
 * N'existe que dans les tests ; l'application ne signe jamais rien.
 */
final class TestSigner
{
    private function __construct(private readonly BigInteger $privateKey) {}

    public static function random(): self
    {
        do {
            $d = BigInteger::fromBase(bin2hex(random_bytes(32)), 16);
        } while ($d->isZero() || $d->isGreaterThanOrEqualTo(Secp256k1::n()));

        return new self($d);
    }

    public function address(): TronAddress
    {
        [$x, $y] = Secp256k1::toAffine(Secp256k1::multiply($this->privateKey, Secp256k1::g()));

        return TronMessageSignature::addressFromPublicKey($x, $y);
    }

    public function sign(string $message): string
    {
        $n = Secp256k1::n();
        $e = BigInteger::fromBase(TronMessageSignature::hashMessage($message), 16);

        do {
            $k = BigInteger::fromBase(bin2hex(random_bytes(32)), 16)->mod($n);
            if ($k->isZero()) {
                continue;
            }
            [$rx, $ry] = Secp256k1::toAffine(Secp256k1::multiply($k, Secp256k1::g()));
            $r = $rx->mod($n);
            $s = $k->modInverse($n)->multipliedBy($e->plus($r->multipliedBy($this->privateKey)))->mod($n);
        } while ($r->isZero() || $s->isZero() || $rx->isGreaterThanOrEqualTo($n));

        $v = 27 + ($ry->isOdd() ? 1 : 0);

        return '0x'.str_pad($r->toBase(16), 64, '0', STR_PAD_LEFT)
            .str_pad($s->toBase(16), 64, '0', STR_PAD_LEFT)
            .dechex($v);
    }
}
