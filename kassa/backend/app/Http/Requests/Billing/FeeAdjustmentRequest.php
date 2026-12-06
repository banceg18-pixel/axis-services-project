<?php

namespace App\Http\Requests\Billing;

use Illuminate\Foundation\Http\FormRequest;

final class FeeAdjustmentRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            // Montant USDT signé (négatif = avoir), 6 décimales max.
            'amount' => ['required', 'string', 'regex:/^-?\d+([.,]\d{1,6})?$/', 'not_regex:/^-?0+([.,]0+)?$/'],
            'mode' => ['sometimes', 'in:test,live'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ];
    }
}
