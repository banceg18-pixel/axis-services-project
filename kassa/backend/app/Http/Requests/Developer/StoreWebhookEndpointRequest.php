<?php

namespace App\Http\Requests\Developer;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreWebhookEndpointRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'url' => ['required', 'string', 'max:2048', 'url:http,https'],
            'events' => ['required', 'array', 'min:1'],
            'events.*' => ['string', Rule::in(config('kassa_developer.webhooks.events'))],
            // Ignoré pour une clé API : le mode est celui de la clé.
            'mode' => ['sometimes', Rule::in(['test', 'live'])],
        ];
    }

    public function attributes(): array
    {
        return ['url' => 'URL', 'events' => 'événements'];
    }
}
