<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

/** Toute action administrative sensible exige un motif, conservé dans le journal d'audit. */
final class ReasonRequest extends FormRequest
{
    public function rules(): array
    {
        return ['reason' => ['required', 'string', 'min:5', 'max:1000']];
    }

    public function attributes(): array
    {
        return ['reason' => 'motif'];
    }
}
