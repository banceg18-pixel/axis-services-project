<?php

namespace App\Http\Controllers;

use App\Models\CompanyProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{
    public function index()
    {
        $company = active_company() ?? CompanyProfile::first();
        $profiles = CompanyProfile::orderBy('profile_name')->get();

        abort_if(! $company, 404, 'Aucune société configurée.');

        return view('settings.index', compact('company', 'profiles'));
    }

    public function update(Request $request)
    {
        $company = active_company() ?? CompanyProfile::firstOrFail();

        $fields = [
            'company_name', 'company_email', 'company_phone', 'company_address', 'company_siret', 'company_vat',
            'pdf_footer_text', 'pdf_footer_text_de', 'pdf_payment_terms', 'pdf_payment_terms_de',
            'pdf_delivery_time', 'pdf_delivery_time_de', 'pdf_ownership_clause', 'pdf_ownership_clause_de',
            'pdf_template', 'logo_pdf_size', 'brand_color_primary', 'brand_color_secondary', 'tax_rate',
            'signature_name', 'signature_title',
            'email_quote_subject', 'email_quote_subject_de', 'email_quote_body', 'email_quote_body_de',
            'email_admin_accept_subject', 'email_admin_accept_body',
            'email_payment_subject', 'email_payment_body', 'email_payment_subject_de', 'email_payment_body_de',
            'email_client_accept_subject', 'email_client_accept_body', 'email_client_accept_subject_de', 'email_client_accept_body_de',
            'rib_titulaire', 'rib_iban', 'rib_bic',
            'shipping_br_1_max', 'shipping_br_1_fr', 'shipping_br_1_de',
            'shipping_br_2_max', 'shipping_br_2_fr', 'shipping_br_2_de',
            'shipping_br_3_max', 'shipping_br_3_fr', 'shipping_br_3_de',
            'shipping_br_4_fr', 'shipping_br_4_de',
            'invoice_prefix', 'quote_validity_days',
        ];

        $request->validate([
            'company_name'        => ['required', 'string', 'max:255'],
            'company_email'       => ['nullable', 'email', 'max:255'],
            'tax_rate'            => ['nullable', 'numeric', 'min:0', 'max:100'],
            'quote_validity_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'logo'                => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp', 'max:5120'],
        ]);

        $data = $request->only($fields);

        if ($request->boolean('remove_logo') && $company->logo_path) {
            Storage::disk('public')->delete($company->logo_path);
            $data['logo_path'] = null;
        }
        if ($request->hasFile('logo')) {
            $data['logo_path'] = $request->file('logo')->store('logos', 'public');
        }

        $company->update($data);

        return redirect()->route('settings.index')->with('success', 'Paramètres enregistrés.');
    }

    public function storeProfile(Request $request)
    {
        $data = $request->validate([
            'profile_name' => ['required', 'string', 'max:255'],
        ]);

        $company = CompanyProfile::create([
            'profile_name' => $data['profile_name'],
            'company_name' => $data['profile_name'],
        ]);

        return redirect()->route('settings.index')->with('success', 'Profil créé.');
    }

    public function activateProfile(CompanyProfile $company)
    {
        DB::transaction(function () use ($company) {
            CompanyProfile::where('id', '!=', $company->id)->update(['is_active' => false]);
            $company->update(['is_active' => true]);
        });

        return redirect()->route('settings.index')->with('success', "Profil « {$company->profile_name} » activé.");
    }

    public function destroyProfile(CompanyProfile $company)
    {
        if ($company->is_active) {
            return back()->with('error', 'Activez un autre profil avant de supprimer celui-ci.');
        }

        $company->delete();

        return redirect()->route('settings.index')->with('success', 'Profil supprimé.');
    }
}
