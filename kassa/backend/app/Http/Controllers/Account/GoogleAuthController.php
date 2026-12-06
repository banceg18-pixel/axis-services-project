<?php

namespace App\Http\Controllers\Account;

use App\Domain\Audit\AuditLogger;
use App\Domain\Business\MerchantRegistration;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Contracts\User as SocialiteUser;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

/**
 * Connexion et inscription « Continuer avec Google » (OAuth 2.0 via Socialite).
 *
 * Le parcours passe par des redirections plein écran : le frontend envoie le navigateur sur
 * /auth/google/redirect, Google revient sur /auth/google/callback, puis l'on renvoie vers le frontend.
 * Un compte existant est relié par son adresse e-mail uniquement si Google l'a vérifiée.
 * Si la double authentification est active, le défi 2FA de Fortify reste obligatoire.
 */
class GoogleAuthController extends Controller
{
    public function __construct(
        private readonly MerchantRegistration $registration,
        private readonly AuditLogger $audit,
    ) {}

    /** Fournisseurs de connexion disponibles, pour afficher (ou non) le bouton côté frontend. */
    public function providers(): JsonResponse
    {
        return response()->json(['data' => ['google' => self::enabled()]]);
    }

    public function redirect(): RedirectResponse
    {
        if (! self::enabled()) {
            return $this->toFrontend('/login', ['oauth' => 'unavailable']);
        }

        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        if (! self::enabled()) {
            return $this->toFrontend('/login', ['oauth' => 'unavailable']);
        }
        if ($request->filled('error')) {
            return $this->toFrontend('/login', ['oauth' => 'cancelled']);
        }

        try {
            $google = Socialite::driver('google')->user();
        } catch (Throwable $e) {
            Log::warning('Échec de la connexion Google.', ['exception' => $e::class]);

            return $this->toFrontend('/login', ['oauth' => 'error']);
        }

        $email = strtolower((string) $google->getEmail());
        if ($email === '' || ! $this->emailVerified($google)) {
            return $this->toFrontend('/login', ['oauth' => 'unverified']);
        }

        $isNew = false;
        $user = User::where('google_id', $google->getId())->first();

        if (! $user) {
            $user = User::where('email', $email)->first();
            if ($user) {
                $user->forceFill(['google_id' => $google->getId()])->save();
                $this->audit->record('user.google_linked', $user, actorType: 'user', actorId: $user->id);
            } else {
                // Mot de passe aléatoire : le compte se connecte par Google (ou après « Mot de passe oublié »).
                $user = $this->registration->register([
                    'name' => $google->getName() ?: Str::before($email, '@'),
                    'email' => $email,
                    'password' => Str::password(40),
                    'business_name' => null,
                ]);
                $user->forceFill(['google_id' => $google->getId()])->save();
                $isNew = true;
            }
        }

        // Google a vérifié l'adresse : inutile d'envoyer le lien de vérification.
        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        if ($user->hasTwoFactorEnabled()) {
            $request->session()->put(['login.id' => $user->getKey(), 'login.remember' => true]);

            return $this->toFrontend('/login', ['two_factor' => '1']);
        }

        Auth::guard('web')->login($user, remember: true);
        $request->session()->regenerate();

        if ($user->is_staff) {
            return $this->toFrontend('/admin');
        }

        return $this->toFrontend($isNew ? '/app/onboarding' : '/app');
    }

    public static function enabled(): bool
    {
        return filled(config('services.google.client_id')) && filled(config('services.google.client_secret'));
    }

    private function emailVerified(SocialiteUser $google): bool
    {
        $raw = method_exists($google, 'getRaw') ? $google->getRaw() : [];

        return filter_var($raw['email_verified'] ?? $raw['verified_email'] ?? false, FILTER_VALIDATE_BOOLEAN);
    }

    /** @param array<string, string> $query */
    private function toFrontend(string $path, array $query = []): RedirectResponse
    {
        $url = rtrim((string) config('kassa.frontend_url'), '/').$path;

        return redirect()->away($query ? $url.'?'.http_build_query($query) : $url);
    }
}
