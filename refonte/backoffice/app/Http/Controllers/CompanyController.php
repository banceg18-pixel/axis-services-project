<?php

namespace App\Http\Controllers;

use App\Models\CompanyProfile;
use App\Services\QuoteMailer;
use App\Services\WooCommerce;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CompanyController extends Controller
{
    public function index()
    {
        $companies = CompanyProfile::withCount(['quotes', 'clients'])->orderBy('profile_name')->get();

        return view('companies.index', compact('companies'));
    }

    public function create()
    {
        return view('companies.create');
    }

    public function store(Request $request)
    {
        $data = $this->validateCompany($request);
        $data = $this->handleSecrets($request, $data, null);
        $data = $this->handleLogo($request, $data, null);

        CompanyProfile::create($data);

        return redirect()->route('companies.index')->with('success', 'Profil société créé.');
    }

    public function edit(CompanyProfile $company)
    {
        return view('companies.edit', compact('company'));
    }

    public function update(Request $request, CompanyProfile $company)
    {
        $data = $this->validateCompany($request);
        $data = $this->handleSecrets($request, $data, $company);
        $data = $this->handleLogo($request, $data, $company);

        $company->update($data);

        return redirect()->route('companies.index')->with('success', 'Profil mis à jour.');
    }

    public function destroy(CompanyProfile $company)
    {
        if ($company->is_active) {
            return back()->with('error', 'Activez un autre profil avant de supprimer celui-ci.');
        }

        $company->delete();

        return redirect()->route('companies.index')->with('success', 'Profil supprimé.');
    }

    public function activate(CompanyProfile $company)
    {
        DB::transaction(function () use ($company) {
            CompanyProfile::where('id', '!=', $company->id)->update(['is_active' => false]);
            $company->update(['is_active' => true]);
        });

        return redirect()->route('companies.index')->with('success', "Profil « {$company->profile_name} » activé.");
    }

    public function resetData(CompanyProfile $company)
    {
        $company->quotes()->delete();
        $company->clients()->delete();

        return redirect()->route('companies.index')->with('success', 'Devis et clients de la société supprimés.');
    }

    public function testSmtp(CompanyProfile $company)
    {
        try {
            app(QuoteMailer::class)->mailerFor($company)->raw('Test SMTP — Quotes Generator', function ($m) use ($company) {
                $m->to($company->admin_email ?: $company->company_email)->subject('Test SMTP');
            });

            return response()->json(['success' => true, 'message' => 'E-mail de test envoyé.']);
        } catch (\Throwable $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function testWoocommerce(CompanyProfile $company)
    {
        $woo = new WooCommerce($company);
        if (! $woo->configured()) {
            return response()->json(['success' => false, 'message' => 'WooCommerce non configuré.']);
        }

        try {
            $woo->searchProducts('a', 1);
        } catch (\Throwable $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()]);
        }

        return response()->json(['success' => true, 'message' => 'Connexion WooCommerce réussie.']);
    }

    private function validateCompany(Request $request): array
    {
        return $request->validate([
            'profile_name'    => ['required', 'string', 'max:255'],
            'company_name'    => ['required', 'string', 'max:255'],
            'company_email'   => ['nullable', 'email', 'max:255'],
            'company_phone'   => ['nullable', 'string', 'max:30'],
            'company_address' => ['nullable', 'string', 'max:500'],
            'admin_email'     => ['nullable', 'email', 'max:255'],
            'brand_color_primary'   => ['nullable', 'string', 'max:7'],
            'brand_color_secondary' => ['nullable', 'string', 'max:7'],
            'signature_name'  => ['nullable', 'string', 'max:255'],
            'signature_title' => ['nullable', 'string', 'max:255'],
            'invoice_prefix'  => ['nullable', 'string', 'max:10'],
            'currency'        => ['nullable', 'string', 'max:5'],
            'tax_rate'        => ['nullable', 'numeric', 'min:0', 'max:100'],
            'quote_validity_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'mail_host'       => ['nullable', 'string', 'max:255'],
            'mail_port'       => ['nullable', 'integer'],
            'mail_encryption' => ['nullable', 'in:tls,ssl,'],
            'mail_username'   => ['nullable', 'string', 'max:255'],
            'mail_from_address' => ['nullable', 'email', 'max:255'],
            'mail_from_name'  => ['nullable', 'string', 'max:255'],
            'wc_store_url'    => ['nullable', 'url', 'max:255'],
            'wc_consumer_key' => ['nullable', 'string', 'max:255'],
            'logo'            => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp', 'max:5120'],
        ]);
    }

    /** Ne remplace les secrets que s'ils sont fournis. */
    private function handleSecrets(Request $request, array $data, ?CompanyProfile $company): array
    {
        foreach (['mail_password', 'wc_consumer_secret'] as $secret) {
            if (filled($request->input($secret))) {
                $data[$secret] = $request->input($secret);
            }
        }

        return $data;
    }

    private function handleLogo(Request $request, array $data, ?CompanyProfile $company): array
    {
        if ($request->boolean('remove_logo') && $company?->logo_path) {
            Storage::disk('public')->delete($company->logo_path);
            $data['logo_path'] = null;
        }

        if ($request->hasFile('logo')) {
            $data['logo_path'] = $request->file('logo')->store('logos', 'public');
        }

        return $data;
    }
}
