<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Acceptation par le commerçant d'un paiement insuffisant (le statut reste underpaid, la décision est tracée).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payment_requests', function (Blueprint $table) {
            $table->timestamp('underpaid_accepted_at')->nullable()->after('confirmed_at');
            $table->foreignUlid('underpaid_accepted_by')->nullable()->after('underpaid_accepted_at')->constrained('users')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('payment_requests', function (Blueprint $table) {
            $table->dropConstrainedForeignId('underpaid_accepted_by');
            $table->dropColumn('underpaid_accepted_at');
        });
    }
};
