<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\CompanyProfile;
use App\Models\Quote;
use App\Models\User;
use App\Services\QuoteMailer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/** Parcours complet de chaque fonctionnalité de la plateforme. */
class AuditTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private CompanyProfile $company;

    private Client $client;

    protected function setUp(): void
    {
        parent::setUp();

        $this->company = CompanyProfile::create(['profile_name' => 'Principal', 'company_name' => 'Principal', 'is_active' => true, 'admin_email' => 'admin@example.test']);
        $this->user = User::factory()->create();
        $this->client = Client::create(['first_name' => 'Ana', 'last_name' => 'Test', 'email' => 'ana@example.test', 'company_profile_id' => $this->company->id]);
        $this->actingAs($this->user);
        Mail::fake();
    }

    private function quote(array $attributes = []): Quote
    {
        $quote = Quote::create($attributes + [
            'quote_number' => 'T-'.uniqid(), 'status' => 'sent', 'client_id' => $this->client->id,
            'company_profile_id' => $this->company->id, 'total_amount' => 100, 'valid_until' => now()->addDays(10),
        ]);
        $quote->items()->create(['product_name' => 'Palette', 'quantity' => 1, 'unit_price' => 100, 'line_total' => 100, 'position' => 0]);

        return $quote;
    }

    private function storeQuote(): void
    {
        $this->post('/quotes', [
            'client_id' => $this->client->id,
            'items' => [['product_name' => 'Palette', 'quantity' => 2, 'unit_price' => 10]],
        ])->assertRedirect();
    }

    public function test_every_page_renders(): void
    {
        $quote = $this->quote();

        foreach (['/', '/pilotage', '/documentation', '/quotes', '/quotes?view=quotes', '/quotes/create', "/quotes/{$quote->id}", '/clients', '/clients/create', "/clients/{$this->client->id}",
            "/clients/{$this->client->id}/edit", '/users', '/users/create', "/users/{$this->user->id}/edit", '/companies', '/companies/create',
            "/companies/{$this->company->id}/edit", '/settings', '/system/config', "/quotes/{$quote->id}/pdf", "/quotes/{$quote->id}/pdf/preview", "/quote/{$quote->public_token}"] as $url) {
            $this->get($url)->assertOk();
        }
    }

    public function test_quote_numbers_stay_unique_after_a_deletion(): void
    {
        $this->storeQuote();
        $this->storeQuote();
        Quote::oldest('id')->first()->delete();
        $this->storeQuote();

        $numbers = Quote::pluck('quote_number');
        $this->assertSame($numbers->count(), $numbers->unique()->count());
    }

    public function test_sending_a_quote_moves_it_to_sent(): void
    {
        $quote = $this->quote(['status' => 'draft']);

        $this->post("/quotes/{$quote->id}/send")->assertSessionHas('success');

        $this->assertSame('sent', $quote->fresh()->status);
    }

    public function test_a_failed_email_leaves_the_quote_unchanged(): void
    {
        $quote = $this->quote(['status' => 'draft']);
        $this->mock(QuoteMailer::class)->shouldReceive('sendQuote')->andThrow(new \RuntimeException('smtp'));

        $this->from("/quotes/{$quote->id}")->post("/quotes/{$quote->id}/send")->assertSessionHas('error');

        $this->assertSame('draft', $quote->fresh()->status);
    }

    public function test_rib_can_be_sent_with_a_percentage(): void
    {
        $quote = $this->quote();

        $this->post("/quotes/{$quote->id}/confirm-payment", ['payment_percent' => 30])->assertSessionHas('success');
        $this->assertTrue($quote->fresh()->rib_sent);
        $this->assertSame(30, (int) $quote->fresh()->payment_percent);

        $this->post("/quotes/{$quote->id}/confirm-payment", ['payment_percent' => 300])->assertSessionHasErrors('payment_percent');
    }

    public function test_language_can_be_changed(): void
    {
        $quote = $this->quote();

        $this->patch("/quotes/{$quote->id}/language", ['language' => 'de']);

        $this->assertSame('de', $quote->fresh()->language);
    }

    public function test_client_can_accept_once_and_cannot_change_their_answer(): void
    {
        $quote = $this->quote();

        $this->post("/quote/{$quote->public_token}/accept")->assertRedirect();
        $this->assertSame('accepted', $quote->fresh()->status);

        $this->post("/quote/{$quote->public_token}/reject");
        $this->assertSame('accepted', $quote->fresh()->status);
    }

    public function test_client_cannot_answer_an_expired_or_unsent_quote(): void
    {
        $expired = $this->quote(['valid_until' => now()->subDay()]);
        $draft = $this->quote(['status' => 'draft']);

        $this->post("/quote/{$expired->public_token}/accept");
        $this->post("/quote/{$draft->public_token}/accept");

        $this->assertSame('sent', $expired->fresh()->status);
        $this->assertSame('draft', $draft->fresh()->status);
    }

    public function test_overdue_quotes_become_expired(): void
    {
        $quote = $this->quote(['valid_until' => now()->subDays(2)]);

        $this->get('/quotes?view=quotes')->assertOk();

        $this->assertSame('expired', $quote->fresh()->status);
    }

    public function test_client_lifecycle(): void
    {
        $this->post('/clients', ['first_name' => 'Léo', 'last_name' => 'Roy', 'email' => 'leo@example.test', 'client_type' => 'pro'])->assertRedirect();
        $client = Client::firstWhere('email', 'leo@example.test');

        $this->put("/clients/{$client->id}", ['first_name' => 'Léon', 'last_name' => 'Roy', 'email' => 'leo@example.test', 'client_type' => 'pro'])->assertRedirect();
        $this->assertSame('Léon', $client->fresh()->first_name);

        $this->patch("/clients/{$client->id}/type", ['client_type' => 'particulier'])->assertOk();
        $this->assertSame('particulier', $client->fresh()->client_type);

        $this->delete("/clients/{$client->id}")->assertRedirect();
        $this->assertNull(Client::find($client->id));
    }

    public function test_deleting_a_client_keeps_their_quotes_readable(): void
    {
        $quote = $this->quote();

        $this->delete("/clients/{$this->client->id}");

        $this->assertNull($quote->fresh()->client_id);
        $this->get("/quotes/{$quote->id}")->assertOk();
        $this->get('/quotes?view=quotes')->assertOk();
        $this->from("/quotes/{$quote->id}")->post("/quotes/{$quote->id}/send")->assertSessionHas('error');
    }

    public function test_user_lifecycle(): void
    {
        $this->post('/users', ['name' => 'Eva', 'email' => 'eva@example.test', 'password' => 'motdepasse', 'password_confirmation' => 'motdepasse'])->assertRedirect('/users');
        $user = User::firstWhere('email', 'eva@example.test');

        $this->delete("/users/{$user->id}")->assertRedirect('/users');
        $this->assertNull(User::find($user->id));
    }

    public function test_a_user_cannot_delete_their_own_account(): void
    {
        $this->from('/users')->delete("/users/{$this->user->id}")->assertSessionHas('error');

        $this->assertNotNull(User::find($this->user->id));
    }

    public function test_user_assigned_to_a_company_only_sees_its_data(): void
    {
        $other = CompanyProfile::create(['profile_name' => 'Autre', 'company_name' => 'Autre']);
        $foreign = $this->quote(['company_profile_id' => $other->id, 'quote_number' => 'AUTRE-1', 'status' => 'received']);
        $own = $this->quote(['quote_number' => 'MIENNE-1', 'status' => 'received']);

        $this->user->update(['company_profile_id' => $this->company->id]);

        $this->get('/quotes')->assertSee('MIENNE-1')->assertDontSee('AUTRE-1');
        $this->get("/quotes/{$own->id}")->assertOk();
        $this->get("/quotes/{$foreign->id}")->assertNotFound();
    }

    public function test_the_active_company_cannot_be_deleted(): void
    {
        $this->from('/companies')->delete("/companies/{$this->company->id}")->assertSessionHas('error');

        $this->assertNotNull(CompanyProfile::find($this->company->id));
    }

    public function test_company_can_be_activated(): void
    {
        $other = CompanyProfile::create(['profile_name' => 'Autre', 'company_name' => 'Autre']);

        $this->post("/companies/{$other->id}/activate")->assertRedirect();

        $this->assertTrue($other->fresh()->is_active);
        $this->assertFalse($this->company->fresh()->is_active);
    }

    public function test_settings_reject_invalid_values_and_files(): void
    {
        Storage::fake('public');

        $this->post('/settings', ['company_name' => 'Principal', 'logo' => UploadedFile::fake()->create('virus.php', 1, 'text/x-php')])->assertSessionHasErrors('logo');
        $this->post('/settings', ['company_name' => 'Principal', 'tax_rate' => 'abc'])->assertSessionHasErrors('tax_rate');
        $this->post('/settings', ['company_name' => 'Nouveau nom'])->assertSessionHasNoErrors();

        $this->assertSame('Nouveau nom', $this->company->fresh()->company_name);
    }

    public function test_password_change_requires_the_current_password(): void
    {
        $this->post('/system/change-password', ['current_password' => 'faux', 'new_password' => 'nouveau-mdp', 'new_password_confirmation' => 'nouveau-mdp'])->assertSessionHas('error');
        $this->post('/system/change-password', ['current_password' => 'password', 'new_password' => 'nouveau-mdp', 'new_password_confirmation' => 'nouveau-mdp'])->assertSessionHas('success');
    }

    public function test_woocommerce_test_reports_missing_configuration(): void
    {
        $this->post('/system/test-woocommerce')->assertSessionHas('error');
    }

    public function test_login_is_rate_limited(): void
    {
        auth()->logout();

        foreach (range(1, 5) as $attempt) {
            $this->post('/login', ['email' => 'a@example.test', 'password' => 'faux'])->assertSessionHasErrors();
        }

        $this->post('/login', ['email' => 'a@example.test', 'password' => 'faux'])->assertStatus(429);
    }

    public function test_resending_an_expired_quote_gives_it_a_new_validity(): void
    {
        $quote = $this->quote(['status' => 'expired', 'valid_until' => now()->subDays(3)]);

        $this->post("/quotes/{$quote->id}/send")->assertSessionHas('success');

        $this->assertTrue($quote->fresh()->awaitsClientResponse());
    }

    public function test_sync_never_reverts_a_processed_order(): void
    {
        $this->company->update(['wc_store_url' => 'https://boutique.example.test', 'wc_consumer_key' => 'ck', 'wc_consumer_secret' => 'cs']);
        $quote = $this->quote(['status' => 'accepted', 'wc_order_id' => 77, 'quote_number' => 'DEV-77']);
        Http::fake(['*' => Http::response([['id' => 77, 'status' => 'on-hold', 'total' => '5', 'billing' => ['email' => 'ana@example.test']]])]);

        $this->postJson('/yith/sync')->assertOk();

        $this->assertSame('accepted', $quote->fresh()->status);
        $this->assertSame('DEV-77', $quote->fresh()->quote_number);
    }

    public function test_unknown_page_shows_the_error_page(): void
    {
        $this->get('/nimporte-quoi')->assertNotFound()->assertSee('Page introuvable');
    }
}
