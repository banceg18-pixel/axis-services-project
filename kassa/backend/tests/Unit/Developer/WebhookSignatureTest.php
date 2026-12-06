<?php

use App\Domain\Webhooks\WebhookSignature;

it('vérifie une signature valide', function () {
    $body = '{"id":"evt_1","type":"payment.confirmed"}';
    $header = WebhookSignature::header($body, ['whsec_abc'], 1_700_000_000);

    expect(WebhookSignature::verify($body, $header, 'whsec_abc', 300, 1_700_000_100))->toBeTrue();
});

it('refuse un corps modifié ou un mauvais secret', function () {
    $header = WebhookSignature::header('{"a":1}', ['whsec_abc'], 1_700_000_000);

    expect(WebhookSignature::verify('{"a":2}', $header, 'whsec_abc', 300, 1_700_000_000))->toBeFalse()
        ->and(WebhookSignature::verify('{"a":1}', $header, 'whsec_autre', 300, 1_700_000_000))->toBeFalse();
});

it('refuse un horodatage hors tolérance (rejeu)', function () {
    $header = WebhookSignature::header('{}', ['whsec_abc'], 1_700_000_000);

    expect(WebhookSignature::verify('{}', $header, 'whsec_abc', 300, 1_700_000_301))->toBeFalse()
        ->and(WebhookSignature::verify('{}', $header, 'whsec_abc', 300, 1_699_999_699))->toBeFalse();
});

it('accepte l\'une des signatures pendant une rotation de secret', function () {
    $header = WebhookSignature::header('{}', ['whsec_ancien', 'whsec_nouveau'], 1_700_000_000);

    expect(WebhookSignature::verify('{}', $header, 'whsec_nouveau', 300, 1_700_000_000))->toBeTrue();
});

it('refuse un en-tête mal formé', function (string $header) {
    expect(WebhookSignature::verify('{}', $header, 'whsec_abc', 300, 1_700_000_000))->toBeFalse();
})->with(['', 'v1=abc', 't=1700000000', 't=abc,v1=def']);
