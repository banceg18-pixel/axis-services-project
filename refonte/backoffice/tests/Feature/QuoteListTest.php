<?php

namespace Tests\Feature;

use App\Models\CompanyProfile;
use App\Models\Quote;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuoteListTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create());
        Quote::create(['quote_number' => 'CMD-RECU', 'status' => 'received']);
        Quote::create(['quote_number' => 'DEV-BROUILLON', 'status' => 'draft']);
        Quote::create(['quote_number' => 'DEV-ENVOYE', 'status' => 'sent']);
    }

    public function test_orders_list_only_contains_received_quotes(): void
    {
        $this->get('/quotes')
            ->assertSee('CMD-RECU')
            ->assertDontSee('DEV-BROUILLON')
            ->assertDontSee('DEV-ENVOYE');
    }

    public function test_quotes_list_excludes_received_orders(): void
    {
        $this->get('/quotes?view=quotes')
            ->assertSee('DEV-BROUILLON')
            ->assertSee('DEV-ENVOYE')
            ->assertViewHas('quotes', fn ($quotes) => ! $quotes->contains('quote_number', 'CMD-RECU'));
    }

    public function test_quotes_list_can_filter_by_status(): void
    {
        $this->get('/quotes?view=quotes&status=sent')
            ->assertSee('DEV-ENVOYE')
            ->assertDontSee('DEV-BROUILLON');
    }

    public function test_status_filter_cannot_reveal_quotes_in_the_orders_list(): void
    {
        $this->get('/quotes?status=sent')->assertSee('CMD-RECU')->assertDontSee('DEV-ENVOYE');
    }

    public function test_configuration_has_its_own_navigation(): void
    {
        CompanyProfile::create(['profile_name' => 'Test', 'company_name' => 'Test', 'is_active' => true]);

        foreach (['/companies', '/system/config', '/settings', '/users'] as $url) {
            $this->get($url)->assertOk()->assertSee('Société')->assertSee('Système')->assertSee('Paramètres')->assertSee('Utilisateurs');
        }

        $this->get('/quotes')->assertSee('Configuration')->assertDontSee('>Système', false)->assertDontSee('Utilisateurs')->assertDontSee(auth()->user()->email);
    }

    public function test_configuration_pages_use_the_gray_theme(): void
    {
        CompanyProfile::create(['profile_name' => 'Test', 'company_name' => 'Test', 'is_active' => true]);

        foreach (['/companies', '/system/config', '/settings', '/users'] as $url) {
            $this->get($url)->assertSee('#4b5563')->assertDontSee('#1e3a8a');
        }

        $this->get('/quotes')->assertSee('#1e3a8a')->assertDontSee('#4b5563');
    }

    public function test_own_profile_stays_outside_configuration(): void
    {
        $this->get('/users/'.auth()->id().'/edit')->assertOk()->assertSee('Mon profil')->assertSee('#1e3a8a');

        $other = User::factory()->create();
        $this->get("/users/{$other->id}/edit")->assertOk()->assertSee('#4b5563');
    }

    public function test_updating_own_profile_returns_to_it(): void
    {
        $user = auth()->user();

        $this->put("/users/{$user->id}", ['name' => 'Nouveau nom', 'email' => $user->email])
            ->assertRedirect(route('users.edit', $user));

        $this->assertSame('Nouveau nom', $user->fresh()->name);
    }

    public function test_notifications_list_received_orders_only(): void
    {
        $numbers = array_column(Quote::notifications(), 'number');

        $this->assertSame(['CMD-RECU'], $numbers);
    }

    public function test_pdf_is_generated(): void
    {
        $company = CompanyProfile::create(['profile_name' => 'Test', 'company_name' => 'Test', 'is_active' => true]);
        $quote = Quote::firstWhere('quote_number', 'DEV-ENVOYE');
        $quote->update(['company_profile_id' => $company->id]);

        $response = $this->get(route('quotes.pdf.preview', $quote))->assertOk();

        $this->assertStringStartsWith('%PDF', $response->getContent());
    }
}
