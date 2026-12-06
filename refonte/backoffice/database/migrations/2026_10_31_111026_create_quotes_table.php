<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_profile_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('client_id')->nullable()->constrained()->nullOnDelete();
            $table->string('quote_number')->index();
            $table->string('source')->default('manual');   // quote_request | cart | manual
            $table->string('status')->default('draft');     // received | draft | sent | accepted | rejected | expired
            $table->unsignedBigInteger('wc_order_id')->nullable();
            $table->string('wc_status')->nullable();
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->string('currency', 5)->default('€');
            $table->date('valid_until')->nullable();
            $table->string('language', 2)->default('fr');   // fr | de
            $table->string('public_token', 64)->unique()->nullable();
            $table->string('payment_terms')->nullable();
            $table->unsignedTinyInteger('payment_percent')->default(100);
            $table->decimal('discount_percent', 5, 2)->default(0);
            $table->decimal('shipping_amount', 10, 2)->default(0);
            $table->decimal('tax_rate_override', 5, 2)->nullable();
            $table->boolean('rib_sent')->default(false);
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('rejected_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotes');
    }
};
