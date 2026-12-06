<?php

use App\Domain\Wallet\Crypto\Secp256k1;
use App\Domain\Wallet\Crypto\TronMessageSignature;
use Brick\Math\BigInteger;
use Tests\Unit\Accounts\Support\TestSigner;

it('dérive la clé publique connue de la clé privée 1 (point générateur)', function () {
    [$x, $y] = Secp256k1::toAffine(Secp256k1::multiply(BigInteger::one(), Secp256k1::g()));

    expect($x->isEqualTo(Secp256k1::g()[0]))->toBeTrue()
        ->and($y->isEqualTo(Secp256k1::g()[1]))->toBeTrue();
});

it('calcule 2G conformément au vecteur de référence secp256k1', function () {
    [$x] = Secp256k1::toAffine(Secp256k1::multiply(BigInteger::of(2), Secp256k1::g()));

    expect(strtoupper($x->toBase(16)))->toBe('C6047F9441ED7D6D3045406E95C07CD85C778E4B8CEF3CA7ABAC09B95C709EE5');
});

it('dérive l\'adresse depuis la clé publique comme TRON/Ethereum (vecteur clé privée = 1)', function () {
    [$x, $y] = Secp256k1::g();

    // Adresse Ethereum publique de la clé privée 1 : 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf.
    expect(TronMessageSignature::addressFromPublicKey($x, $y)->hex)->toBe('417e5f4552091a69125d5dfcb7b8c2659029395bdf');
});

it('retrouve l\'adresse du signataire', function () {
    $signer = TestSigner::random();
    $message = "Kassa : vérification de l'adresse\nNonce : abc123";

    $recovered = TronMessageSignature::recoverAddress($message, $signer->sign($message));

    expect($recovered->equals($signer->address()))->toBeTrue();
});

it('ne retrouve pas l\'adresse si le message diffère', function () {
    $signer = TestSigner::random();

    $recovered = TronMessageSignature::recoverAddress('message B', $signer->sign('message A'));

    expect($recovered->equals($signer->address()))->toBeFalse();
});

it('accepte v sous la forme 0/1', function () {
    $signer = TestSigner::random();
    $signature = $signer->sign('test');
    $v = hexdec(substr($signature, -2)) - 27;
    $normalized = substr($signature, 0, -2).str_pad(dechex($v), 2, '0', STR_PAD_LEFT);

    expect(TronMessageSignature::recoverAddress('test', $normalized)->equals($signer->address()))->toBeTrue();
});

it('refuse une signature malformée', function (string $signature) {
    TronMessageSignature::recoverAddress('test', $signature);
})->throws(InvalidArgumentException::class)->with([
    'trop courte' => '0x1234',
    'non hexadécimale' => '0x'.str_repeat('zz', 65),
    'r nul' => '0x'.str_repeat('0', 64).str_repeat('1', 64).'1b',
]);
