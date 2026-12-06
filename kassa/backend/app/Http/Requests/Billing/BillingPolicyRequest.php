<?php

namespace App\Http\Requests\Billing;

use Illuminate\Foundation\Http\FormRequest;

final class BillingPolicyRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'cycle' => ['required', 'in:weekly,monthly'],
            'due_days' => ['required', 'integer', 'min:1', 'max:90'],
            'minimum' => ['required', 'string', 'regex:/^\d+([.,]\d{1,6})?$/'],
            'reminder_offsets_days' => ['required', 'array', 'max:10'],
            'reminder_offsets_days.*' => ['integer', 'min:-30', 'max:90', 'distinct'],
            'suspension_enabled' => ['required', 'boolean'],
            'suspension_after_days' => ['required', 'integer', 'min:1', 'max:180'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ];
    }
}
