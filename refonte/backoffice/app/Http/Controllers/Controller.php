<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

abstract class Controller
{
    /** Après une création : un formulaire ouvert en popup redirige la page parente, pas son cadre. */
    protected function redirectAfterCreate(Request $request, string $url, string $message)
    {
        if ($request->boolean('embed')) {
            $request->session()->flash('success', $message);

            return response()->view('partials.form-modal-done', compact('url'));
        }

        return redirect($url)->with('success', $message);
    }
}
