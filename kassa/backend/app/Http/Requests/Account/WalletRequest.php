<?php

namespace App\Http\Requests\Account;

use Illuminate\Foundation\Http\FormRequest;

/** Ajout (address + label) ou renommage (label seul) d'une adresse. */
class WalletRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'address' => [$this->isMethod('post') ? 'required' : 'prohibited', 'string', 'max:64'],
            'label' => ['required', 'string', 'max:80'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['address.prohibited' => 'L\'adresse ne peut pas être modifiée : ajoutez une nouvelle adresse.'];
    }
}
