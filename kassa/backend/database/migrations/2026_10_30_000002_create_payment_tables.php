<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Demandes de paiement, événements et transferts blockchain, attribution.
// Montants : unités de base USDT (10^6) en NUMERIC(38,0). Voir docs/BLOCKCHAIN_DESIGN.md.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fee_rules', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('scope'); // default | business
            $table->foreignUlid('business_id')->nullable()->constrained()->restrictOnDelete();
            $table->integer('rate_bps');
            $table->decimal('fixed_fee_units', 38, 0)->default(0);
            $table->decimal('min_fee_units', 38, 0)->default(0);
            $table->timestamp('valid_from');
            $table->timestamp('valid_to')->nullable();
            $table->foreignUlid('created_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('reason')->nullable();
            $table->timestamps();
            $table->index(['scope', 'business_id', 'valid_from']);
        });

        Schema::create('idempotency_keys', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->string('key', 255);
            $table->string('request_hash', 64);
            $table->integer('response_status')->nullable();
            $table->jsonb('response_body')->nullable();
            $table->timestamp('locked_until')->nullable();
            $table->timestamps();
            $table->unique(['business_id', 'key']);
        });

        Schema::create('payment_requests', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->foreignUlid('wallet_address_id')->constrained()->restrictOnDelete();
            $table->string('reference', 32)->unique(); // publique, non devinable
            $table->string('mode'); // test | live
            $table->string('merchant_order_ref')->nullable();
            $table->string('description', 500)->nullable();
            $table->decimal('amount_requested', 38, 0);
            $table->decimal('amount_expected', 38, 0);
            $table->decimal('amount_received', 38, 0)->default(0);
            $table->string('status');
            $table->timestamp('expires_at');
            $table->timestamp('grace_until');
            $table->timestamp('detected_at')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->string('return_url', 2048)->nullable();
            $table->jsonb('metadata')->nullable();
            $table->foreignUlid('idempotency_key_id')->nullable()->constrained()->nullOnDelete();
            $table->string('created_via')->default('dashboard'); // dashboard | api
            $table->timestamps();
            $table->index(['business_id', 'status', 'created_at']);
            $table->index(['wallet_address_id', 'amount_expected', 'status']);
        });

        // Montant unique : pas deux demandes actives avec le même montant attendu sur la même adresse.
        DB::statement("CREATE UNIQUE INDEX payment_requests_active_amount_unique ON payment_requests (wallet_address_id, mode, amount_expected) WHERE status IN ('created','pending','detected','confirming','underpaid')");

        Schema::create('payment_status_histories', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('payment_request_id')->constrained()->restrictOnDelete();
            $table->string('from_status')->nullable();
            $table->string('to_status');
            $table->text('reason')->nullable();
            $table->string('actor_type'); // system | user | admin | api
            $table->string('actor_id')->nullable();
            $table->timestamp('created_at');
            $table->index(['payment_request_id', 'created_at']);
        });

        Schema::create('blockchain_events', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('source'); // poll | provider_webhook | reconciliation | simulator
            $table->string('dedupe_key')->unique();
            $table->jsonb('payload');
            $table->timestamp('received_at');
            $table->timestamp('processed_at')->nullable();
            $table->text('error')->nullable();
        });

        Schema::create('blockchain_transfers', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('network');
            $table->string('kind')->default('trc20'); // trc20 | trx (preuves de contrôle)
            $table->string('tx_hash', 80);
            $table->integer('log_index')->default(0);
            $table->string('contract_address', 34)->nullable();
            $table->string('from_address', 34);
            $table->string('to_address', 34);
            $table->decimal('amount', 38, 0);
            $table->bigInteger('block_number')->nullable();
            $table->timestamp('block_timestamp')->nullable();
            $table->string('tx_status'); // success | reverted
            $table->string('finality'); // seen | included | solidified
            $table->timestamp('verified_at')->nullable();
            $table->string('verification_source');
            $table->boolean('is_simulated')->default(false);
            $table->timestamps();
            $table->unique(['network', 'tx_hash', 'log_index']);
            $table->index(['to_address', 'block_timestamp']);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('payment_request_id')->constrained()->restrictOnDelete();
            $table->foreignUlid('blockchain_transfer_id')->unique()->constrained()->restrictOnDelete();
            $table->decimal('amount', 38, 0);
            $table->string('attribution'); // auto_exact | auto_complement | auto_tolerance | manual
            $table->foreignUlid('attributed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('attribution_reason')->nullable();
            $table->timestamps();
        });

        Schema::create('reconciliation_cases', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('blockchain_transfer_id')->unique()->constrained()->restrictOnDelete();
            $table->foreignUlid('business_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('kind'); // ambiguous | late_payment | unmatched_amount
            $table->jsonb('candidate_payment_request_ids');
            $table->string('status')->default('open'); // open | resolved | dismissed
            $table->text('resolution')->nullable();
            $table->foreignUlid('resolved_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reconciliation_cases');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('blockchain_transfers');
        Schema::dropIfExists('blockchain_events');
        Schema::dropIfExists('payment_status_histories');
        Schema::dropIfExists('payment_requests');
        Schema::dropIfExists('idempotency_keys');
        Schema::dropIfExists('fee_rules');
    }
};
