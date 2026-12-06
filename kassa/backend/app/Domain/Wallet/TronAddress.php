<?php

namespace App\Domain\Wallet;

use Brick\Math\BigInteger;
use InvalidArgumentException;
use Stringable;

/**
 * Adresse TRON (Base58Check, préfixe 0x41, 34 caractères commençant par « T »).
 * Conversion vers/depuis la forme hexadécimale (41 + 20 octets) utilisée par les nœuds et les logs.
 */
final class TronAddress implements Stringable
{
    private const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

    private function __construct(public readonly string $base58, public readonly string $hex) {}

    public static function fromBase58(string $address): self
    {
        $address = trim($address);
        if (! preg_match('/^T[1-9A-HJ-NP-Za-km-z]{33}$/', $address)) {
            throw new InvalidArgumentException('Adresse TRON invalide : format attendu « T… » de 34 caractères.');
        }

        $bytes = self::base58Decode($address);
        if (strlen($bytes) !== 25) {
            throw new InvalidArgumentException('Adresse TRON invalide : longueur incorrecte.');
        }

        $payload = substr($bytes, 0, 21);
        $checksum = substr($bytes, 21);
        if ($payload[0] !== "\x41" || ! hash_equals(self::checksum($payload), $checksum)) {
            throw new InvalidArgumentException('Adresse TRON invalide : somme de contrôle incorrecte.');
        }

        return new self($address, bin2hex($payload));
    }

    /** Accepte « 41… » (42 car.), « 0x… » ou 40 car. hex (forme EVM des topics de logs). */
    public static function fromHex(string $hex): self
    {
        $hex = strtolower(preg_replace('/^0x/i', '', trim($hex)));
        if (strlen($hex) === 64) { // topic de log : 32 octets, adresse dans les 20 derniers
            $hex = substr($hex, 24);
        }
        if (strlen($hex) === 40) {
            $hex = '41'.$hex;
        }
        if (! preg_match('/^41[0-9a-f]{40}$/', $hex)) {
            throw new InvalidArgumentException('Adresse TRON hexadécimale invalide.');
        }

        $payload = hex2bin($hex);

        return new self(self::base58Encode($payload.self::checksum($payload)), $hex);
    }

    public static function isValid(string $address): bool
    {
        try {
            self::fromBase58($address);

            return true;
        } catch (InvalidArgumentException) {
            return false;
        }
    }

    public function equals(self $other): bool
    {
        return $this->hex === $other->hex;
    }

    public function __toString(): string
    {
        return $this->base58;
    }

    private static function checksum(string $payload): string
    {
        return substr(hash('sha256', hash('sha256', $payload, true), true), 0, 4);
    }

    private static function base58Decode(string $input): string
    {
        $value = BigInteger::zero();
        foreach (str_split($input) as $char) {
            $value = $value->multipliedBy(58)->plus(strpos(self::ALPHABET, $char));
        }
        $hex = $value->isZero() ? '' : $value->toBase(16);
        $bytes = hex2bin(strlen($hex) % 2 ? '0'.$hex : $hex);
        $leading = strspn($input, '1');

        return str_repeat("\x00", $leading).$bytes;
    }

    private static function base58Encode(string $bytes): string
    {
        $value = BigInteger::fromBase(bin2hex($bytes), 16);
        $out = '';
        while ($value->isPositive()) {
            [$value, $rem] = $value->quotientAndRemainder(58);
            $out = self::ALPHABET[$rem->toInt()].$out;
        }

        return str_repeat('1', strlen($bytes) - strlen(ltrim($bytes, "\x00"))).$out;
    }
}
