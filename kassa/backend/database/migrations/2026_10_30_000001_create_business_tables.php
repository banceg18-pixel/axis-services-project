<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Entreprises, membres, portefeuilles. Voir docs/ARCHITECTURE.md §7.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('businesses', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('name');
            $table->string('website')->nullable();
            $table->string('legal_name')->nullable();
            $table->string('country', 2)->nullable();
            $table->text('billing_address')->nullable();
            $table->string('billing_email')->nullable();
            $table->string('status')->default('active'); // active | suspended | closed
            $table->text('suspended_reason')->nullable();
            $table->timestamp('suspended_at')->nullable();
            $table->timestamp('onboarding_completed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('business_members', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->foreignUlid('user_id')->constrained()->restrictOnDelete();
            $table->string('role')->default('owner'); // owner | admin | developer | viewer
            $table->timestamps();
            $table->unique(['business_id', 'user_id']);
        });

        Schema::create('wallet_addresses', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->string('network')->default('tron-mainnet');
            $table->string('address', 34);
            $table->string('label');
            $table->boolean('is_primary')->default(false);
            $table->string('verification_status')->default('unverified'); // unverified | pending | verified | failed
            $table->string('verification_method')->nullable(); // signature | micro_transfer
            $table->text('verification_challenge')->nullable();
            $table->decimal('verification_amount_sun', 38, 0)->nullable(); // défi micro-transfert, en sun (1 TRX = 10^6 sun)
            $table->timestamp('verification_expires_at')->nullable();
            $table->string('verification_tx_hash', 64)->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('usable_from')->nullable(); // délai de sécurité après changement (D-022)
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();
            $table->index(['network', 'address']);
        });

        // Une adresse active n'appartient qu'à un commerçant ; une seule principale par entreprise.
        DB::statement('CREATE UNIQUE INDEX wallet_addresses_active_unique ON wallet_addresses (network, address) WHERE archived_at IS NULL');
        DB::statement('CREATE UNIQUE INDEX wallet_addresses_one_primary ON wallet_addresses (business_id, network) WHERE is_primary AND archived_at IS NULL');
    }

    public function down(): void
    {
        Schema::dropIfExists('wallet_addresses');
        Schema::dropIfExists('business_members');
        Schema::dropIfExists('businesses');
    }
};
