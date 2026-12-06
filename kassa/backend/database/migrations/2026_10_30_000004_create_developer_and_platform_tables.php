<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Clés API, webhooks, notifications, audit, paramètres plateforme.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('api_keys', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->string('mode'); // test | live
            $table->string('name');
            $table->string('prefix', 32)->unique(); // partie publique : kssa_live_xxxxxxxx
            $table->string('secret_hash', 64);
            $table->string('last_four', 4);
            $table->jsonb('scopes');
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->foreignUlid('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });

        Schema::create('api_request_logs', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('api_key_id')->constrained()->restrictOnDelete();
            $table->string('method', 10);
            $table->string('path');
            $table->integer('status');
            $table->string('ip', 45)->nullable();
            $table->integer('duration_ms')->nullable();
            $table->timestamp('created_at');
            $table->index(['api_key_id', 'created_at']);
        });

        Schema::create('webhook_endpoints', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained()->restrictOnDelete();
            $table->string('mode');
            $table->string('url', 2048);
            $table->jsonb('events');
            $table->text('secret'); // chiffré (cast encrypted)
            $table->string('status')->default('active'); // active | disabled
            $table->integer('consecutive_failures')->default(0);
            $table->timestamp('first_failure_at')->nullable();
            $table->timestamp('disabled_at')->nullable();
            $table->timestamps();
        });

        Schema::create('webhook_deliveries', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('webhook_endpoint_id')->constrained()->restrictOnDelete();
            $table->string('event_id', 40); // evt_<ulid>
            $table->string('event_type');
            $table->jsonb('payload');
            $table->integer('attempt')->default(0);
            $table->timestamp('next_attempt_at')->nullable();
            $table->integer('response_status')->nullable();
            $table->text('response_excerpt')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('failed_at')->nullable();
            $table->timestamps();
            $table->unique(['webhook_endpoint_id', 'event_id']);
            $table->index(['next_attempt_at']);
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->ulidMorphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('actor_type'); // system | user | admin | api
            $table->string('actor_id')->nullable();
            $table->foreignUlid('business_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('action');
            $table->string('subject_type')->nullable();
            $table->string('subject_id')->nullable();
            $table->text('reason')->nullable();
            $table->jsonb('before')->nullable();
            $table->jsonb('after')->nullable();
            $table->string('ip', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at');
            $table->index(['subject_type', 'subject_id']);
            $table->index(['business_id', 'created_at']);
        });

        Schema::create('platform_settings', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->jsonb('value');
            $table->foreignUlid('updated_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_settings');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('webhook_deliveries');
        Schema::dropIfExists('webhook_endpoints');
        Schema::dropIfExists('api_request_logs');
        Schema::dropIfExists('api_keys');
    }
};
