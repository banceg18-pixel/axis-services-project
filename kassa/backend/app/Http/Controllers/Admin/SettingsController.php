<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Platform\PlatformSettings;
use App\Domain\Wallet\TronAddress;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class SettingsController extends Controller
{
    /** Adresse TRON de réception des micro-transferts de preuve de contrôle (D-009). Jamais devinée ni codée en dur. */
    public function updateWalletVerificationAddress(Request $request, PlatformSettings $settings): JsonResponse
    {
        $data = $request->validate([
            'address' => ['required', 'string', function ($attribute, $value, $fail) {
                if (! TronAddress::isValid((string) $value)) {
                    $fail('Adresse TRON invalide.');
                }
            }],
            'address_confirmation' => ['required', 'same:address'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $settings->set(PlatformSettings::WALLET_VERIFICATION_ADDRESS, $data['address'], $request->user(), $data['reason']);

        return response()->json(['data' => ['key' => PlatformSettings::WALLET_VERIFICATION_ADDRESS, 'value' => $data['address']]]);
    }
}
