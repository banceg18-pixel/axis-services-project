<?php

namespace App\Http\Requests\Developer;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

final class StoreApiKeyRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'mode' => ['required', Rule::in(['test', 'live'])],
            'scopes' => ['required', 'array', 'min:1'],
            'scopes.*' => ['string', Rule::in(config('kassa_developer.api_keys.scopes'))],
            // Ré-authentification obligatoire pour une clé de production.
            'password' => ['required_if:mode,live', 'nullable', 'string'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            if ($this->input('mode') === 'live' && ! $validator->errors()->has('password')
                && ! Hash::check((string) $this->input('password'), $this->user()->password)) {
                $validator->errors()->add('password', 'Mot de passe incorrect.');
            }
            if ($this->input('mode') === 'live' && ! $this->user()->hasVerifiedEmail()) {
                $validator->errors()->add('mode', 'Vérifiez votre adresse e-mail avant de créer une clé de production.');
            }
        }];
    }

    public function attributes(): array
    {
        return ['name' => 'nom', 'scopes' => 'permissions', 'password' => 'mot de passe'];
    }
}
