<?php

use Laravel\Fortify\Features;

/*
| Fortify en mode SPA : routes JSON uniquement (views=false), sous /api/auth, sur la pile
| de middleware « web » (session + CSRF) utilisée par le frontend via Sanctum.
| Les liens envoyés par e-mail pointent vers le frontend (voir FortifyServiceProvider).
*/
return [

    'guard' => 'web',

    'passwords' => 'users',

    'username' => 'email',

    'email' => 'email',

    'lowercase_usernames' => true,

    'home' => env('FRONTEND_URL', 'http://localhost:5173').'/app',

    'prefix' => 'api/auth',

    'domain' => null,

    'middleware' => ['web'],

    'limiters' => [
        'login' => 'login',
        'two-factor' => 'two-factor',
    ],

    'views' => false,

    'features' => [
        Features::registration(),
        Features::resetPasswords(),
        // Vérification d'e-mail : routes propres (signature relative, compatible proxy) dans routes/api/auth.php.
        Features::updateProfileInformation(),
        Features::updatePasswords(),
        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]),
    ],

];
