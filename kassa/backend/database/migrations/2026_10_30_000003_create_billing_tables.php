<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Registre des commissions, factures, règlements. Voir docs/BLOCKCHAIN_DESIGN.md §8.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->string('number')->unique(); // KSA-2026-000001
            $table->date('period_start');
            $table->date('period_end');
            $table->string('status'); // draft | issued | partially_paid | paid | overdue | cancelled | disputed
            $table->decimal('subtotal', 38, 0);
            $table->decimal('adjustments', 38, 0)->default(0);
            $table->decimal('total', 38, 0);
            $table->decimal('amount_paid', 38, 0)->default(0);
            $table->timestamp('issued_at')->nullable();
            $table->timestamp('due_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('last_reminder_at')->nullable();
            $table->text('notes_admin')->nullable();
            $table->timestamps();
            $table->unique(['business_id', 'period_start', 'period_end']);
            $table->index(['status', 'due_at']);
        });

        Schema::create('fee_ledger_entries', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->string('type'); // fee | reversal | adjustment
            $table->foreignUlid('payment_request_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignUlid('fee_rule_id')->nullable()->constrained()->restrictOnDelete();
            $table->decimal('base_amount', 38, 0)->default(0);
            $table->integer('rate_bps')->nullable();
            $table->decimal('amount', 38, 0); // signé
            $table->string('currency')->default('USDT');
            $table->string('mode'); // test | live
            $table->foreignUlid('invoice_id')->nullable()->constrained()->restrictOnDelete();
            $table->ulid('reverses_entry_id')->nullable();
            $table->text('reason')->nullable();
            $table->foreignUlid('created_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('created_at');
            $table->index(['business_id', 'invoice_id', 'created_at']);
        });

        // Clé étrangère sur la même table : ajoutée une fois la clé primaire créée.
        Schema::table('fee_ledger_entries', function (Blueprint $table) {
            $table->foreign('reverses_entry_id')->references('id')->on('fee_ledger_entries')->restrictOnDelete();
        });

        // Une seule commission par demande de paiement.
        DB::statement("CREATE UNIQUE INDEX fee_ledger_one_fee_per_payment ON fee_ledger_entries (payment_request_id) WHERE type = 'fee'");

        Schema::create('invoice_items', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('invoice_id')->constrained()->restrictOnDelete();
            $table->foreignUlid('fee_ledger_entry_id')->unique()->constrained()->restrictOnDelete();
            $table->decimal('amount', 38, 0);
            $table->timestamps();
        });

        Schema::create('settlements', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->string('submitted_tx_hash', 80)->unique();
            $table->foreignUlid('blockchain_transfer_id')->nullable()->unique()->constrained()->restrictOnDelete();
            $table->decimal('amount', 38, 0)->default(0);
            $table->string('mode'); // test | live
            $table->string('status'); // submitted | verifying | confirmed | rejected | review_required
            $table->foreignUlid('submitted_by')->constrained('users')->restrictOnDelete();
            $table->integer('verification_attempts')->default(0);
            $table->timestamp('verified_at')->nullable();
            $table->foreignUlid('reviewed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();
            $table->index(['business_id', 'status']);
        });

        Schema::create('invoice_settlements', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('invoice_id')->constrained()->restrictOnDelete();
            $table->foreignUlid('settlement_id')->constrained()->restrictOnDelete();
            $table->decimal('amount_allocated', 38, 0);
            $table->timestamps();
            $table->unique(['invoice_id', 'settlement_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_settlements');
        Schema::dropIfExists('settlements');
        Schema::dropIfExists('invoice_items');
        Schema::dropIfExists('fee_ledger_entries');
        Schema::dropIfExists('invoices');
    }
};
