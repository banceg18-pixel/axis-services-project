<?php

namespace App\Actions\Fortify;

use Illuminate\Contracts\Validation\Rule;
use Illuminate\Validation\Rules\Password;

trait PasswordValidationRules
{
    /**
     * @return array<int, Rule|array<mixed>|string>
     */
    protected function passwordRules(): array
    {
        $password = Password::min(config('kassa_accounts.password_min_length'));

        if (config('kassa_accounts.password_uncompromised')) {
            $password = $password->uncompromised();
        }

        return ['required', 'string', $password, 'confirmed'];
    }
}
