<?php

namespace App\Http\Controllers\Payments;

use App\Http\Controllers\Controller;
use App\Http\Resources\Payments\PublicPaymentResource;
use App\Models\PaymentRequest;

/** Page de paiement hébergée : lecture seule, sans authentification, limitée en débit. */
class PublicPaymentController extends Controller
{
    public function show(string $reference): PublicPaymentResource
    {
        $request = preg_match('/^[0-9A-Za-z]{22}$/', $reference)
            ? PaymentRequest::with(['business', 'walletAddress'])->where('reference', $reference)->first()
            : null;

        abort_if($request === null, 404, 'Demande de paiement introuvable.');

        return PublicPaymentResource::make($request);
    }
}
