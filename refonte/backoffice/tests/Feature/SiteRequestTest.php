<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\CompanyProfile;
use App\Models\Quote;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Commandes et demandes de contact envoyées par le site public. */
class SiteRequestTest extends TestCase
{
    use RefreshDatabase;

    private CompanyProfile $company;

    protected function setUp(): void
    {
        parent::setUp();
        $this->company = CompanyProfile::create(['profile_name' => 'Principal', 'company_name' => 'Simon Transit', 'is_active' => true, 'admin_email' => 'admin@example.test']);
        config(['services.site.key' => 'secret-test', 'mail.default' => 'array']);
    }

    /** @return array<string, string> destinataire => sujet des e-mails envoyés */
    private function sentMails(): array
    {
        return collect(app('mailer')->getSymfonyTransport()->messages())
            ->mapWithKeys(fn ($m) => [$m->getEnvelope()->getRecipients()[0]->getAddress() => $m->getOriginalMessage()->getSubject()])
            ->all();
    }

    private function order(array $override = []): array
    {
        return array_replace_recursive([
            'type' => 'order',
            'ref' => 'ST-1',
            'customer' => ['firstName' => 'Ana', 'lastName' => 'Test', 'email' => 'Ana@Example.test'],
            'items' => [
                ['name' => 'Conteneur 8 pieds', 'sku' => 'conteneurs-stockage-8-pieds', 'quantity' => 2, 'unitPrice' => 1080],
                ['name' => 'Conteneur 20 pieds', 'quantity' => 1, 'unitPrice' => 1290.5],
            ],
            'note' => 'Paiement Bridge 123',
        ], $override);
    }

    public function test_refuse_sans_cle_configuree_ou_mauvaise_cle(): void
    {
        $this->postJson('/api/site/requests', $this->order(), ['Authorization' => 'Bearer faux'])->assertStatus(401);

        config(['services.site.key' => '']);
        $this->postJson('/api/site/requests', $this->order(), ['Authorization' => 'Bearer '])->assertStatus(503);

        $this->assertSame(0, Quote::count());
    }

    public function test_commande_cree_client_devis_et_lignes(): void
    {
        $this->postJson('/api/site/requests', $this->order(), ['Authorization' => 'Bearer secret-test'])
            ->assertCreated()->assertJson(['ok' => true, 'number' => 'ST-1']);

        $quote = Quote::with('items', 'client')->sole();
        $this->assertSame('cart', $quote->source);
        $this->assertSame('received', $quote->status);
        $this->assertSame($this->company->id, $quote->company_profile_id);
        $this->assertEquals(3450.5, (float) $quote->total_amount);
        $this->assertCount(2, $quote->items);
        $this->assertEquals(2160, (float) $quote->items[0]->line_total);
        $this->assertSame('ana@example.test', $quote->client->email);
        $this->assertStringContainsString('Paiement Bridge 123', $quote->notes);

        // L'administrateur est prévenu et le client reçoit son récapitulatif.
        $mails = $this->sentMails();
        $this->assertSame('Nouvelle commande ST-1 — Ana Test', $mails['admin@example.test']);
        $this->assertSame('Votre commande ST-1 — Simon Transit', $mails['ana@example.test']);

        // Même e-mail : le client existant est réutilisé.
        $this->postJson('/api/site/requests', $this->order(['ref' => 'ST-2']), ['Authorization' => 'Bearer secret-test'])->assertCreated();
        $this->assertSame(1, Client::count());
        $this->assertSame(2, Quote::count());
    }

    public function test_demande_de_contact_arrive_en_demande_de_devis(): void
    {
        $this->postJson('/api/site/requests', [
            'type' => 'contact',
            'ref' => 'CT-1',
            'customer' => ['firstName' => 'Bob', 'email' => 'bob@example.test', 'phone' => '0600000000'],
            'need' => 'Location',
            'message' => 'Un 20 pieds à Chartres',
        ], ['Authorization' => 'Bearer secret-test'])->assertCreated();

        $quote = Quote::sole();
        $this->assertSame('quote_request', $quote->source);
        $this->assertSame('received', $quote->status);
        $this->assertEquals(0, (float) $quote->total_amount);
        $this->assertStringContainsString('Besoin : Location', $quote->notes);
        $this->assertStringContainsString('0600000000', $quote->notes);
        $this->assertStringContainsString('Un 20 pieds à Chartres', $quote->notes);

        // Contact : seul l'administrateur reçoit un e-mail.
        $this->assertSame(['admin@example.test' => 'Nouvelle demande de contact CT-1 — Bob'], $this->sentMails());
    }

    public function test_donnees_invalides_refusees(): void
    {
        $auth = ['Authorization' => 'Bearer secret-test'];
        $this->postJson('/api/site/requests', $this->order(['customer' => ['email' => 'pas-un-email']]), $auth)->assertStatus(422);
        $this->postJson('/api/site/requests', ['type' => 'order', 'ref' => 'ST-3', 'customer' => ['firstName' => 'A', 'email' => 'a@b.fr']], $auth)->assertStatus(422);
        $this->postJson('/api/site/requests', $this->order(['items' => [['quantity' => 500]]]), $auth)->assertStatus(422);
        $this->assertSame(0, Quote::count());
    }
}
