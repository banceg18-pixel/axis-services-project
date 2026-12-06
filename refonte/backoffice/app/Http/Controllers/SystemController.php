<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Quote;
use App\Services\WooCommerce;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

class SystemController extends Controller
{
    public function config()
    {
        $env = [
            'MAIL_MAILER'     => config('mail.default'),
            'MAIL_HOST'       => config('mail.mailers.smtp.host'),
            'MAIL_PORT'       => config('mail.mailers.smtp.port'),
            'MAIL_ENCRYPTION' => config('mail.mailers.smtp.scheme'),
            'MAIL_USERNAME'   => config('mail.mailers.smtp.username'),
            'MAIL_FROM_ADDRESS' => config('mail.from.address'),
            'MAIL_FROM_NAME'  => config('mail.from.name'),
            'WC_STORE_URL'    => env('WC_STORE_URL'),
            'WC_CONSUMER_KEY' => env('WC_CONSUMER_KEY'),
            'APP_URL'         => config('app.url'),
            'DB_CONNECTION'   => config('database.default'),
            'DB_HOST'         => config('database.connections.'.config('database.default').'.host'),
            'DB_PORT'         => config('database.connections.'.config('database.default').'.port'),
            'DB_DATABASE'     => config('database.connections.'.config('database.default').'.database'),
            'DB_USERNAME'     => config('database.connections.'.config('database.default').'.username'),
        ];

        return view('system.config', compact('env'));
    }

    public function updateConfig(Request $request)
    {
        $map = [
            'MAIL_MAILER', 'MAIL_HOST', 'MAIL_PORT', 'MAIL_ENCRYPTION',
            'MAIL_USERNAME', 'MAIL_FROM_ADDRESS', 'MAIL_FROM_NAME',
            'WC_STORE_URL', 'WC_CONSUMER_KEY', 'APP_URL',
        ];
        $values = [];
        foreach ($map as $key) {
            if ($request->filled($key)) {
                $values[$key] = $request->input($key);
            }
        }
        if ($request->filled('MAIL_PASSWORD')) {
            $values['MAIL_PASSWORD'] = $request->input('MAIL_PASSWORD');
        }
        if ($request->filled('WC_CONSUMER_SECRET')) {
            $values['WC_CONSUMER_SECRET'] = $request->input('WC_CONSUMER_SECRET');
        }

        $this->writeEnv($values);
        Artisan::call('config:clear');

        return back()->with('success', 'Configuration enregistrée (.env mis à jour).');
    }

    public function testMail(Request $request)
    {
        $request->validate(['to' => ['required', 'email']]);
        try {
            Mail::raw('Test — Quotes Generator', fn ($m) => $m->to($request->input('to'))->subject('Test SMTP'));

            return back()->with('success', 'E-mail de test envoyé (MAIL_MAILER='.config('mail.default').').');
        } catch (\Throwable $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function testPdf(\App\Services\QuotePdf $pdf)
    {
        $quote = Quote::with('items')->latest()->first();
        if (! $quote) {
            return back()->with('error', 'Aucun devis pour tester le PDF.');
        }

        return $pdf->make($quote)->stream('test.pdf');
    }

    public function testWoocommerce(WooCommerce $woo)
    {
        if (! $woo->configured()) {
            return back()->with('error', 'WooCommerce non configuré.');
        }

        try {
            $woo->searchProducts('a', 1);
        } catch (\Throwable $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Connexion WooCommerce réussie.');
    }

    public function clearCache()
    {
        Artisan::call('view:clear');
        Artisan::call('config:clear');
        Artisan::call('cache:clear');

        return back()->with('success', 'Cache vidé (views + config + cache).');
    }

    public function clearImages()
    {
        Storage::disk('public')->deleteDirectory('items');
        Storage::disk('public')->makeDirectory('items');

        return back()->with('success', 'Images produits supprimées du cache.');
    }

    public function resetActiveCompany()
    {
        $company = active_company();
        if ($company) {
            $company->quotes()->delete();
            $company->clients()->delete();
        }

        return back()->with('success', 'Devis et clients de la société active supprimés.');
    }

    public function resetAllData()
    {
        Quote::query()->delete();
        Client::query()->delete();

        return back()->with('success', 'Tous les devis et clients supprimés.');
    }

    public function updateDatabase(Request $request)
    {
        return back()->with('error', 'Modification BDD désactivée dans la réplique locale (SQLite).');
    }

    public function testDatabase()
    {
        try {
            \DB::connection()->getPdo();

            return back()->with('success', '✅ Connexion base de données OK.');
        } catch (\Throwable $e) {
            return back()->with('error', '❌ '.$e->getMessage());
        }
    }

    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required'],
            'new_password'     => ['required', 'min:8', 'confirmed'],
        ]);

        if (! Hash::check($data['current_password'], Auth::user()->password)) {
            return back()->with('error', 'Mot de passe actuel incorrect.');
        }

        Auth::user()->update(['password' => Hash::make($data['new_password'])]);

        return back()->with('success', 'Mot de passe mis à jour.');
    }

    /** Écrit/MAJ des clés dans le fichier .env. */
    private function writeEnv(array $values): void
    {
        $path = base_path('.env');
        if (! file_exists($path)) {
            return;
        }
        copy($path, base_path('.env.backup'));
        $content = file_get_contents($path);

        foreach ($values as $key => $value) {
            $escaped = str_contains($value, ' ') ? '"'.$value.'"' : $value;
            if (preg_match("/^{$key}=.*$/m", $content)) {
                $content = preg_replace("/^{$key}=.*$/m", "{$key}={$escaped}", $content);
            } else {
                $content .= "\n{$key}={$escaped}";
            }
        }

        file_put_contents($path, $content);
    }
}
