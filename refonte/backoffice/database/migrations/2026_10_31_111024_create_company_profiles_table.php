<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('company_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('profile_name');
            $table->boolean('is_active')->default(false);

            // Informations entreprise
            $table->string('company_name');
            $table->string('company_email')->nullable();
            $table->string('company_phone', 30)->nullable();
            $table->string('company_address', 500)->nullable();
            $table->string('company_siret')->nullable();
            $table->string('company_vat')->nullable();
            $table->string('admin_email')->nullable();

            // Branding & signature
            $table->string('logo_path')->nullable();
            $table->string('brand_color_primary', 7)->default('#4F46E5');
            $table->string('brand_color_secondary', 7)->default('#764ba2');
            $table->string('signature_name')->nullable();
            $table->string('signature_title')->nullable();

            // Configuration devis
            $table->string('invoice_prefix', 10)->default('DEV');
            $table->string('currency', 5)->default('€');
            $table->decimal('tax_rate', 5, 2)->default(0);
            $table->unsignedSmallInteger('quote_validity_days')->default(30);
            $table->string('pdf_template')->default('moderne');
            $table->string('logo_pdf_size')->default('moyen');

            // Conditions commerciales PDF (FR / DE)
            $table->string('pdf_footer_text', 500)->nullable();
            $table->string('pdf_footer_text_de', 500)->nullable();
            $table->string('pdf_payment_terms')->nullable();
            $table->string('pdf_payment_terms_de')->nullable();
            $table->string('pdf_delivery_time')->nullable();
            $table->string('pdf_delivery_time_de')->nullable();
            $table->string('pdf_ownership_clause')->nullable();
            $table->string('pdf_ownership_clause_de')->nullable();

            // Modèles d'e-mail
            $table->string('email_quote_subject')->nullable();
            $table->string('email_quote_subject_de')->nullable();
            $table->text('email_quote_body')->nullable();
            $table->text('email_quote_body_de')->nullable();
            $table->string('email_admin_accept_subject')->nullable();
            $table->text('email_admin_accept_body')->nullable();
            $table->string('email_payment_subject')->nullable();
            $table->text('email_payment_body')->nullable();
            $table->string('email_payment_subject_de')->nullable();
            $table->text('email_payment_body_de')->nullable();
            $table->string('email_client_accept_subject')->nullable();
            $table->text('email_client_accept_body')->nullable();
            $table->string('email_client_accept_subject_de')->nullable();
            $table->text('email_client_accept_body_de')->nullable();

            // Coordonnées bancaires (RIB)
            $table->string('rib_titulaire')->nullable();
            $table->string('rib_iban')->nullable();
            $table->string('rib_bic')->nullable();

            // Barèmes de livraison (4 tranches, FR / DE)
            $table->decimal('shipping_br_1_max', 10, 2)->nullable();
            $table->decimal('shipping_br_1_fr', 10, 2)->nullable();
            $table->decimal('shipping_br_1_de', 10, 2)->nullable();
            $table->decimal('shipping_br_2_max', 10, 2)->nullable();
            $table->decimal('shipping_br_2_fr', 10, 2)->nullable();
            $table->decimal('shipping_br_2_de', 10, 2)->nullable();
            $table->decimal('shipping_br_3_max', 10, 2)->nullable();
            $table->decimal('shipping_br_3_fr', 10, 2)->nullable();
            $table->decimal('shipping_br_3_de', 10, 2)->nullable();
            $table->decimal('shipping_br_4_fr', 10, 2)->nullable();
            $table->decimal('shipping_br_4_de', 10, 2)->nullable();

            // SMTP (par société — override du .env)
            $table->string('mail_host')->nullable();
            $table->unsignedInteger('mail_port')->nullable();
            $table->string('mail_encryption')->nullable();
            $table->string('mail_username')->nullable();
            $table->text('mail_password')->nullable(); // chiffré
            $table->string('mail_from_address')->nullable();
            $table->string('mail_from_name')->nullable();

            // WooCommerce (par société)
            $table->string('wc_store_url')->nullable();
            $table->string('wc_consumer_key')->nullable();
            $table->text('wc_consumer_secret')->nullable(); // chiffré

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('company_profiles');
    }
};
