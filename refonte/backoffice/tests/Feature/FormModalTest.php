<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FormModalTest extends TestCase
{
    use RefreshDatabase;

    private const CLIENT = ['first_name' => 'Ada', 'last_name' => 'Martin', 'email' => 'ada@example.com'];

    private function quotePayload(Client $client): array
    {
        return [
            'client_id' => $client->id,
            'items' => [['product_name' => 'Conteneur', 'quantity' => 1, 'unit_price' => 100]],
        ];
    }

    public function test_create_forms_render_without_navigation_in_embed_mode(): void
    {
        $this->actingAs(User::factory()->create());

        foreach (['/clients/create', '/quotes/create'] as $url) {
            $this->get($url)->assertOk()->assertSee('Navigation principale');
            $this->get($url.'?embed=1')->assertOk()->assertDontSee('Navigation principale')->assertSee('closeFormModal');
        }
    }

    public function test_client_created_from_popup_redirects_the_parent_page(): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post('/clients', self::CLIENT + ['embed' => '1'])->assertOk();

        $client = Client::firstWhere('email', 'ada@example.com');
        $response->assertSee('window.top.location.replace', false);
        $response->assertSee(str_replace('/', '\/', route('clients.show', $client)), false);
        $this->assertSame('Client créé.', session('success'));
    }

    public function test_quote_created_from_popup_redirects_the_parent_page(): void
    {
        $this->actingAs(User::factory()->create());
        $client = Client::create(self::CLIENT);

        $this->post('/quotes', $this->quotePayload($client) + ['embed' => '1'])
            ->assertOk()
            ->assertSee('window.top.location.replace', false);
    }

    public function test_full_page_creation_still_redirects(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/clients', self::CLIENT)->assertRedirect();
    }

    public function test_client_list_filters_by_type(): void
    {
        $this->actingAs(User::factory()->create());
        Client::create(self::CLIENT + ['client_type' => 'pro']);
        Client::create(['first_name' => 'Bob', 'email' => 'bob@example.com', 'client_type' => 'particulier']);

        $this->get('/clients?type=pro')->assertSee('ada@example.com')->assertDontSee('bob@example.com');
    }

    public function test_user_list_can_be_searched(): void
    {
        $this->actingAs(User::factory()->create(['name' => 'Ada Martin']));
        User::factory()->create(['name' => 'Bob Durand']);

        $this->get('/users?search=Ada')->assertSee('Ada Martin')->assertDontSee('Bob Durand');
    }
}
