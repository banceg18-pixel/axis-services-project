<?php

namespace App\Listeners\Notifications;

use App\Enums\PaymentStatus;
use App\Events\PaymentStatusChanged;
use App\Models\BusinessMember;
use App\Models\User;
use App\Notifications\Platform\PaymentStatusNotification;
use App\Support\Money\Usdt;
use Illuminate\Support\Facades\Notification;

final class NotifyMerchantOfPayment
{
    public function handle(PaymentStatusChanged $event): void
    {
        if (! in_array($event->to, [PaymentStatus::Confirmed, PaymentStatus::ReviewRequired], true)) {
            return;
        }

        $request = $event->paymentRequest;
        $userIds = BusinessMember::where('business_id', $request->business_id)->whereIn('role', ['owner', 'admin'])->pluck('user_id');

        Notification::send(User::whereIn('id', $userIds)->get(), new PaymentStatusNotification(
            $request->id,
            $request->reference,
            $event->to->value,
            Usdt::fromUnits($request->amount_received ?? '0'),
            $request->mode,
        ));
    }
}
