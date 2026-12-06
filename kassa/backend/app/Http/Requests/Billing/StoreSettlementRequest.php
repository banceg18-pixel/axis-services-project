<?php

namespace App\Http\Requests\Billing;

use App\Support\CurrentBusiness;
use Illuminate\Foundation\Http\FormRequest;

final class StoreSettlementRequest extends FormRequest
{
    public function rules(): array
    {
        // Live : hash de transaction TRON (64 hex). Test : hash du simulateur accepté.
        $format = app(CurrentBusiness::class)->mode === 'live' ? 'regex:/^[0-9a-fA-F]{64}$/' : 'regex:/^[A-Za-z0-9_]{8,80}$/';

        return [
            'tx_hash' => ['required', 'string', $format, 'unique:settlements,submitted_tx_hash'],
        ];
    }

    public function messages(): array
    {
        return [
            'tx_hash.regex' => 'Le hash de transaction est invalide.',
            'tx_hash.unique' => 'Ce hash de transaction a déjà été soumis.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['tx_hash' => is_string($this->tx_hash) ? strtolower(trim($this->tx_hash)) : $this->tx_hash]);
    }
}
