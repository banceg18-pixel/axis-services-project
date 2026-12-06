<?php

namespace App\Http\Requests\Billing;

use Illuminate\Foundation\Http\FormRequest;

final class GenerateInvoicesRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'business_id' => ['nullable', 'string', 'exists:businesses,id'],
            'period_start' => ['required', 'date'],
            'period_end' => ['required', 'date', 'after_or_equal:period_start', 'before:today'],
            'mode' => ['sometimes', 'in:test,live'],
        ];
    }
}
