<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Quote;
use App\Models\QuoteItem;
use App\Models\User;
use App\Services\QuoteStats;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PilotageTest extends TestCase
{
    use RefreshDatabase;

    private function sale(float $amount, string $acceptedAt, string $source = 'manual', ?int $clientId = null): Quote
    {
        return Quote::create([
            'quote_number' => 'V-'.uniqid(),
            'status' => 'accepted',
            'source' => $source,
            'client_id' => $clientId,
            'total_amount' => $amount,
            'accepted_at' => $acceptedAt,
        ]);
    }

    public function test_page_renders_for_every_period(): void
    {
        $this->actingAs(User::factory()->create());

        foreach (['month', '30d', '90d', '12m', 'year', 'all'] as $period) {
            $this->get("/pilotage?period={$period}")->assertOk();
        }
    }

    public function test_gains_only_count_sales_of_the_period(): void
    {
        $this->sale(100, now()->subDays(2)->toDateTimeString());
        $this->sale(300, now()->subDays(40)->toDateTimeString());

        $metrics = app(QuoteStats::class)->metrics(now()->subDays(30), now());

        $this->assertSame(100.0, $metrics['gains']);
        $this->assertSame(1, $metrics['sales']);
    }

    public function test_rankings_sum_sales_by_client_and_product(): void
    {
        $client = Client::create(['first_name' => 'Ana', 'last_name' => 'Test', 'email' => 'ana@example.test']);
        $quote = $this->sale(100, now()->subDay()->toDateTimeString(), 'cart', $client->id);
        $this->sale(50, now()->subDay()->toDateTimeString(), 'cart', $client->id);
        QuoteItem::create(['quote_id' => $quote->id, 'product_name' => 'Palette', 'quantity' => 2, 'unit_price' => 50, 'line_total' => 100]);

        $stats = app(QuoteStats::class);
        $since = now()->subDays(30);

        $this->assertSame(150.0, $stats->topClients($since, now())[0]['total']);
        $this->assertSame(2, $stats->topClients($since, now())[0]['sales']);
        $this->assertSame('Palette', $stats->topProducts($since, now())[0]['name']);
        $this->assertSame(150.0, $stats->gainsBySource($since, now())[0]['total']);
    }
}
