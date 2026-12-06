<?php

use App\Domain\Wallet\TronAddress;

it('fait l\'aller-retour hexadécimal ↔ Base58Check', function () {
    $hex = '41'.str_repeat('ab', 20);
    $address = TronAddress::fromHex($hex);

    expect($address->base58)->toStartWith('T')->toHaveLength(34)
        ->and(TronAddress::fromBase58($address->base58)->hex)->toBe($hex);
});

it('lit une adresse depuis un topic de log de 32 octets', function () {
    $topic = str_repeat('0', 24).str_repeat('cd', 20);

    expect(TronAddress::fromHex($topic)->hex)->toBe('41'.str_repeat('cd', 20));
});

it('valide l\'adresse de fixture des tests', function () {
    expect(TronAddress::isValid(TEST_TRON_ADDRESS))->toBeTrue();
});

it('refuse une somme de contrôle altérée', function () {
    $valid = TronAddress::fromHex('41'.str_repeat('12', 20))->base58;
    $last = substr($valid, -1);
    $tampered = substr($valid, 0, -1).($last === 'a' ? 'b' : 'a');

    expect(TronAddress::isValid($tampered))->toBeFalse();
});

it('refuse les formats invalides', function (string $input) {
    expect(TronAddress::isValid($input))->toBeFalse();
})->with(['', 'T123', '0x'.str_repeat('a', 40), 'BLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7', 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU0']);
