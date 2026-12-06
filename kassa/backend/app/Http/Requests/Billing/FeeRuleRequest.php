<?php

namespace App\Http\Requests\Billing;

use Illuminate\Foundation\Http\FormRequest;

final class FeeRuleRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'scope' => ['required', 'in:default,business'],
            'business_id' => ['required_if:scope,business', 'prohibited_if:scope,default', 'nullable', 'string', 'exists:businesses,id'],
            'rate_bps' => ['required', 'integer', 'min:0', 'max:10000'],
            'fixed_fee' => ['sometimes', 'string', 'regex:/^\d+([.,]\d{1,6})?$/'],
            'min_fee' => ['sometimes', 'string', 'regex:/^\d+([.,]\d{1,6})?$/'],
            'valid_from' => ['sometimes', 'date', 'after_or_equal:now'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ];
    }
}
