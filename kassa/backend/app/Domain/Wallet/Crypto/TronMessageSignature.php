<?php

namespace App\Domain\Wallet\Crypto;

use App\Domain\Wallet\TronAddress;
use Brick\Math\BigInteger;
use InvalidArgumentException;
use kornrunner\Keccak;

/**
 * Vérification des signatures de message TRON (format TronLink / TronWeb signMessageV2) :
 * condensé = keccak256("\x19TRON Signed Message:\n" + longueur en octets + message),
 * signature = r (32 octets) ‖ s (32 octets) ‖ v (27/28 ou 0/1), en hexadécimal.
 */
final class TronMessageSignature
{
    private const PREFIX = "\x19TRON Signed Message:\n";

    public static function hashMessage(string $message): string
    {
        return Keccak::hash(self::PREFIX.strlen($message).$message, 256);
    }

    /** Adresse TRON du signataire. Lève InvalidArgumentException si la signature est inexploitable. */
    public static function recoverAddress(string $message, string $signatureHex): TronAddress
    {
        $hex = strtolower(preg_replace('/^0x/i', '', trim($signatureHex)));
        if (! preg_match('/^[0-9a-f]{130}$/', $hex)) {
            throw new InvalidArgumentException('Signature malformée : 65 octets hexadécimaux attendus.');
        }

        $r = BigInteger::fromBase(substr($hex, 0, 64), 16);
        $s = BigInteger::fromBase(substr($hex, 64, 64), 16);
        $v = hexdec(substr($hex, 128, 2));
        $recoveryId = $v >= 27 ? $v - 27 : $v;

        [$x, $y] = Secp256k1::recoverPublicKey(
            BigInteger::fromBase(self::hashMessage($message), 16), $r, $s, $recoveryId,
        );

        return self::addressFromPublicKey($x, $y);
    }

    /** Adresse TRON = 0x41 + 20 derniers octets de keccak256(X ‖ Y). */
    public static function addressFromPublicKey(BigInteger $x, BigInteger $y): TronAddress
    {
        $pub = hex2bin(str_pad($x->toBase(16), 64, '0', STR_PAD_LEFT).str_pad($y->toBase(16), 64, '0', STR_PAD_LEFT));

        return TronAddress::fromHex(substr(Keccak::hash($pub, 256), 24));
    }
}
