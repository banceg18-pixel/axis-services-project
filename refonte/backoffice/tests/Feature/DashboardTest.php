<?php

namespace Tests\Feature;

use App\Models\Quote;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    private function quote(array $attributes): Quote
    {
        return Quote::create($attributes + ['quote_number' => 'T-'.uniqid(), 'total_amount' => 1000]);
    }

    private function statusCount(array $page, string $status): int
    {
        return collect($page['props']['statusBreakdown'])->firstWhere('status', $status)['count'];
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/')->assertRedirect('/login');
    }

    public function test_status_breakdown_applies_period_and_source_filters(): void
    {
        $this->quote(['status' => 'received', 'source' => 'cart']);
        $this->quote(['status' => 'received', 'source' => 'manual']);
        $this->quote(['status' => 'sent', 'source' => 'cart', 'created_at' => now()->subDays(60)]);

        $this->actingAs(User::factory()->create())
            ->get('/?stats_period=30d&stats_source=cart')
            ->assertInertia(function (AssertableInertia $page) {
                $this->assertSame(1, $this->statusCount($page->toArray(), 'received'));
                $this->assertSame(0, $this->statusCount($page->toArray(), 'sent'));
            });
    }

    public function test_revenue_is_counted_when_accepted_and_quoted_amount_when_created(): void
    {
        $this->quote([
            'status' => 'accepted',
            'total_amount' => 2500,
            'created_at' => now()->subDays(40),
            'accepted_at' => now()->subDays(2),
        ]);
        $this->quote(['status' => 'sent', 'total_amount' => 700]);

        $this->actingAs(User::factory()->create())
            ->get('/?chart_period=30d')
            ->assertInertia(function (AssertableInertia $page) {
                $series = collect($page->toArray()['props']['series']);

                $this->assertCount(30, $series);
                $this->assertEqualsWithDelta(2500, $series->sum('revenue'), 0.01);
                $this->assertSame(1, $series->sum('sales'));
                $this->assertEqualsWithDelta(700, $series->sum('quoted'), 0.01);
                $this->assertSame(1, $series->sum('quotes'));
            });
    }

    public function test_invalid_filters_fall_back_to_defaults(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/?chart_period=abc&stats_source=abc')
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.chart_period', '90d')
                ->where('filters.stats_source', 'all')
            );
    }
}
