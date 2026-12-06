<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\CompanyProfile;
use App\Models\Quote;
use App\Models\QuoteItem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ---- Société active (réplique du profil "Simon Transit") ----
        $company = CompanyProfile::create([
            'profile_name'        => 'Simon Transit - Conteneurs maritimes et de stockage',
            'is_active'           => true,
            'company_name'        => 'Simon Transit - Conteneurs maritimes et de stockage',
            'company_email'       => 'contacts@simontransit.fr',
            'company_phone'       => '07 87 03 61 69',
            'company_address'     => '9 rue des dix arpents 28380 st Rémy sur avre France',
            'company_siret'       => '',
            'company_vat'         => '',
            'admin_email'         => 'contacts@simontransit.fr',
            'logo_path'           => null,
            'brand_color_primary' => '#1E3A8A',
            'brand_color_secondary' => '#3A5BB0',
            'signature_name'      => 'Simon Transit - Store',
            'signature_title'     => 'Directeur commercial',
            'invoice_prefix'      => 'Sim',
            'currency'            => '€',
            'tax_rate'            => 0,
            'quote_validity_days' => 30,
            'pdf_template'        => 'moderne',
            'logo_pdf_size'       => 'moyen',

            'pdf_footer_text'       => 'Merci de votre confiance.',
            'pdf_payment_terms'     => '100 % virement bancaire avant expédition.',
            'pdf_delivery_time'     => 'Sous 2 à 4 semaines après acceptation.',
            'pdf_ownership_clause'  => 'Les marchandises restent la propriété du vendeur jusqu\'au paiement intégral.',
            'pdf_footer_text_de'    => 'Vielen Dank für Ihr Vertrauen.',
            'pdf_payment_terms_de'  => '100 % Banküberweisung vor Versand.',
            'pdf_delivery_time_de'  => 'Innerhalb von 2 bis 4 Wochen nach Annahme.',
            'pdf_ownership_clause_de' => 'Die Ware bleibt bis zur vollständigen Bezahlung Eigentum des Verkäufers.',

            'email_quote_subject'   => 'Votre devis {{quote_number}} — {{company_name}}',
            'email_quote_body'      => "Bonjour {{client_name}},\n\nVeuillez trouver votre devis {{quote_number}} d'un montant de {{total}}.\nVous pouvez le consulter ici : {{quote_link}}\n\nCordialement,\n{{company_name}}",
            'email_quote_subject_de' => 'Ihr Angebot {{quote_number}} — {{company_name}}',
            'email_quote_body_de'   => "Guten Tag {{client_name}},\n\nanbei Ihr Angebot {{quote_number}} über {{total}}.\nSie können es hier einsehen: {{quote_link}}\n\nMit freundlichen Grüßen,\n{{company_name}}",

            'email_admin_accept_subject' => 'Devis {{quote_number}} accepté',
            'email_admin_accept_body'    => "Le devis {{quote_number}} ({{client_name}}) a été accepté pour {{total}}.",

            'email_payment_subject' => 'Instructions de paiement — devis {{quote_number}}',
            'email_payment_body'    => "Bonjour {{client_name}},\n\nMerci d'avoir accepté le devis {{quote_number}}.\nVeuillez régler {{amount}} par virement :\nTitulaire : {{rib_titulaire}}\nIBAN : {{rib_iban}}\nBIC : {{rib_bic}}\n\nCordialement,\n{{company_name}}",
            'email_payment_subject_de' => 'Zahlungshinweise — Angebot {{quote_number}}',
            'email_payment_body_de'    => "Guten Tag {{client_name}},\n\nvielen Dank für die Annahme des Angebots {{quote_number}}.\nBitte überweisen Sie {{amount}}:\nKontoinhaber: {{rib_titulaire}}\nIBAN: {{rib_iban}}\nBIC: {{rib_bic}}\n\nMit freundlichen Grüßen,\n{{company_name}}",

            'email_client_accept_subject' => 'Confirmation de votre devis {{quote_number}}',
            'email_client_accept_body'    => "Bonjour {{client_name}},\n\nNous confirmons l'acceptation de votre devis {{quote_number}}.\n\nCordialement,\n{{company_name}}",
            'email_client_accept_subject_de' => 'Bestätigung Ihres Angebots {{quote_number}}',
            'email_client_accept_body_de'    => "Guten Tag {{client_name}},\n\nwir bestätigen die Annahme Ihres Angebots {{quote_number}}.\n\nMit freundlichen Grüßen,\n{{company_name}}",

            'rib_titulaire' => 'Simon Transit',
            'rib_iban'      => 'FR76 0000 0000 0000 0000 0000 000',
            'rib_bic'       => 'XXXXXXXX',

            'shipping_br_1_max' => 500,  'shipping_br_1_fr' => 90,  'shipping_br_1_de' => 150,
            'shipping_br_2_max' => 2000, 'shipping_br_2_fr' => 190, 'shipping_br_2_de' => 290,
            'shipping_br_3_max' => 5000, 'shipping_br_3_fr' => 390, 'shipping_br_3_de' => 490,
            'shipping_br_4_fr'  => 590,  'shipping_br_4_de' => 790,

            'mail_host'         => 'smtp.hostinger.com',
            'mail_port'         => 465,
            'mail_encryption'   => 'ssl',
            'mail_username'     => 'contacts@simontransit.fr',
            'mail_password'     => null,
            'mail_from_address' => 'contacts@simontransit.fr',
            'mail_from_name'    => 'Simon Transit - Conteneurs maritimes et de stockage',

            'wc_store_url'       => 'https://simontransit.com',
            'wc_consumer_key'    => '',
            'wc_consumer_secret' => null,
        ]);

        // ---- Utilisateur admin ----
        User::create([
            'name'               => 'Admin',
            'email'              => 'contacts@simontransit.fr',
            'password'           => Hash::make('password'),
            'company_profile_id' => $company->id,
        ]);

        // ---- Clients ----
        $client1 = Client::create([
            'company_profile_id' => $company->id,
            'first_name' => 'Client', 'last_name' => 'Exemple',
            'email' => 'client.exemple@exemple.test', 'phone' => '01 23 45 67 89',
            'address' => '1 rue de l\'Exemple, 75000 Paris',
            'client_type' => 'particulier',
            'created_at' => Carbon::parse('2026-09-15 18:55'),
        ]);

        $client2 = Client::create([
            'company_profile_id' => $company->id,
            'first_name' => 'Cliente', 'last_name' => 'Exemple',
            'email' => 'cliente.exemple@exemple.test', 'phone' => '01 98 76 54 32',
            'address' => null,
            'client_type' => 'particulier',
            'created_at' => Carbon::parse('2026-09-15 19:10'),
        ]);

        // ---- Devis 1 : commande fictive (panier) ----
        $this->makeQuote($company, $client1, [
            'quote_number' => 'WC-1001', 'source' => 'cart', 'status' => 'received',
            'wc_order_id' => 1001, 'wc_status' => 'on-hold',
            'valid_until' => '2026-10-15', 'language' => 'fr',
            'created_at' => Carbon::parse('2026-09-15 18:55'),
        ], [
            ['Sanitaire Autonome Amenage', 1, 3800],
            ['Conteneur maritime de stockage 6 pieds - Ocassion', 1, 1030],
            ['Conteneur maritime 20 pieds - Occasion', 1, 1674],
        ]);

        // ---- Devis 2 : commande fictive (demande de devis) ----
        $this->makeQuote($company, $client2, [
            'quote_number' => 'WC-1002', 'source' => 'quote_request', 'status' => 'received',
            'wc_order_id' => 1002, 'wc_status' => 'ywraq-new',
            'valid_until' => '2026-10-15', 'language' => 'fr',
            'created_at' => Carbon::parse('2026-09-15 19:10'),
        ], [
            ['Conteneur maritime 40 pieds High Cube - Neuf', 1, 4908],
        ]);
    }

    private function makeQuote(CompanyProfile $company, Client $client, array $attrs, array $items): void
    {
        $total = collect($items)->sum(fn ($i) => $i[1] * $i[2]);

        $quote = Quote::create(array_merge([
            'company_profile_id' => $company->id,
            'client_id'          => $client->id,
            'public_token'       => Str::random(64),
            'total_amount'       => $total,
            'currency'           => '€',
            'payment_terms'      => '100 % virement bancaire avant expédition.',
            'payment_percent'    => 100,
            'tax_rate_override'  => 0,
        ], $attrs));

        foreach ($items as $pos => [$name, $qty, $price]) {
            QuoteItem::create([
                'quote_id'     => $quote->id,
                'product_name' => $name,
                'quantity'     => $qty,
                'unit_price'   => $price,
                'line_total'   => $qty * $price,
                'position'     => $pos,
            ]);
        }
    }
}
