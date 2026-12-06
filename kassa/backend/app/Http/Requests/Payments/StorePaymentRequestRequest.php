<?php

namespace App\Http\Requests\Payments;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/** Validation de forme ; les règles métier (adresse, fournisseur, plafonds) sont dans PaymentRequestService. */
class StorePaymentRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $schemes = app()->isProduction() ? 'https' : 'https,http';

        return [
            'amount' => ['required', 'string', 'regex:/^\d{1,7}([.,]\d{1,6})?$/'],
            'merchant_order_ref' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:500'],
            'expires_in_minutes' => ['nullable', 'integer', 'min:'.config('kassa.payments.min_expiry_minutes'), 'max:'.config('kassa.payments.max_expiry_minutes')],
            'return_url' => ['nullable', 'string', 'max:2048', "url:{$schemes}"],
            'metadata' => ['nullable', 'array', 'max:'.config('kassa.payments.metadata_max_keys')],
        ];
    }

    public function messages(): array
    {
        return [
            'amount.regex' => 'Le montant doit être un nombre décimal positif (au plus 6 décimales), transmis sous forme de chaîne.',
            'return_url.url' => 'L\'URL de retour doit être une adresse HTTPS valide.',
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            $metadata = $this->input('metadata');
            if (! is_array($metadata)) {
                return;
            }
            foreach ($metadata as $key => $value) {
                if (! is_string($key) || strlen($key) > 40 || ! (is_scalar($value) || $value === null) || (is_string($value) && mb_strlen($value) > 500)) {
                    $validator->errors()->add('metadata', 'Métadonnées : clés texte (40 caractères max.), valeurs simples (texte de 500 caractères max., nombre, booléen).');

                    return;
                }
            }
            if (strlen((string) json_encode($metadata)) > (int) config('kassa.payments.metadata_max_bytes')) {
                $validator->errors()->add('metadata', 'Métadonnées trop volumineuses (4 Ko maximum).');
            }
        }];
    }
}
