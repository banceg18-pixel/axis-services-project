<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Factures séparées par mode (test/live) et numérotation séquentielle sûre en concurrence.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->string('mode')->default('live')->after('business_id');
            $table->dropUnique(['business_id', 'period_start', 'period_end']);
            $table->unique(['business_id', 'mode', 'period_start', 'period_end']);
        });

        // Un compteur par série (« live-2026 », « test-2026 ») incrémenté atomiquement (INSERT … ON CONFLICT).
        Schema::create('invoice_number_sequences', function (Blueprint $table) {
            $table->string('series')->primary();
            $table->bigInteger('last_value');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_number_sequences');

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropUnique(['business_id', 'mode', 'period_start', 'period_end']);
            $table->unique(['business_id', 'period_start', 'period_end']);
            $table->dropColumn('mode');
        });
    }
};
