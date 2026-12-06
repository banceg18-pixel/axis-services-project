<?php

use App\Enums\PaymentStatus;
use App\Events\PaymentStatusChanged;
use App\Notifications\Platform\PaymentStatusNotification;
use Illuminate\Support\Facades\Notification;

require_once __DIR__.'/Helpers.php';

beforeEach(function () {
    [$this->user, $this->business, $this->wallet] = merchant();
});

it('notifie le commerçant d\'un paiement confirmé (in-app et e-mail selon préférence)', function () {
    Notification::fake();
    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);

    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);

    Notification::assertSentTo($this->user, PaymentStatusNotification::class, fn ($n, $channels) => $channels === ['database', 'mail']);
});

it('n\'envoie pas d\'e-mail si la préférence est désactivée', function () {
    Notification::fake();
    $this->user->forceFill(['notification_preferences' => ['payment_confirmed' => false]])->save();
    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);

    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);

    Notification::assertSentTo($this->user, PaymentStatusNotification::class, fn ($n, $channels) => $channels === ['database']);
});

it('liste et marque les notifications comme lues', function () {
    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::ReviewRequired);
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Pending, PaymentStatus::ReviewRequired);

    $this->actingAs($this->user, 'sanctum');
    $list = $this->getJson('/api/dashboard/notifications')->assertOk()
        ->assertJsonPath('meta.unread', 1)
        ->assertJsonPath('data.0.title', 'Paiement à vérifier');

    $this->postJson('/api/dashboard/notifications/'.$list->json('data.0.id').'/read')->assertOk();
    $this->getJson('/api/dashboard/notifications')->assertJsonPath('meta.unread', 0);
});

it('n\'expose pas les notifications d\'un autre utilisateur', function () {
    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);
    $id = $this->user->notifications()->first()->id;

    [$other] = merchant(false);
    $this->actingAs($other, 'sanctum')->postJson("/api/dashboard/notifications/{$id}/read")->assertNotFound();
});
