<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\CompanyProfile;
use App\Models\Quote;
use App\Models\QuoteItem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/** Données fictives de la version de test en ligne. */
class DemoSeeder extends Seeder
{
    private const PEOPLE = [
        ['Claire', 'Martin', 'particulier'], ['Thomas', 'Bernard', 'pro'], ['Julie', 'Lefebvre', 'particulier'],
        ['Marc', 'Dubois', 'pro'], ['Sophie', 'Moreau', 'particulier'], ['Lucas', 'Laurent', 'pro'],
        ['Emma', 'Roux', 'particulier'], ['Hans', 'Keller', 'pro'],
    ];

    private const PRODUCTS = [
        ['Pack cartons déménagement', 45], ['Palette Europe', 18], ['Film étirable 500 mm', 12],
        ['Sangle d\'arrimage', 9], ['Caisse de transport', 85],
    ];

    public function run(): void
    {
        User::query()->update(['password' => Hash::make(env('ADMIN_PASSWORD'))]);

        // Sans serveur d'envoi, les e-mails restent dans les journaux.
        $company = CompanyProfile::first();
        $company->update(['mail_host' => null, 'mail_username' => null, 'mail_password' => null]);

        Quote::query()->delete();
        Client::query()->delete();

        $clients = array_map(fn (array $person, int $index) => Client::create([
            'first_name' => $person[0], 'last_name' => $person[1], 'client_type' => $person[2],
            'email' => strtolower("{$person[0]}.{$person[1]}@exemple.test"), 'phone' => "01 23 45 67 0{$index}",
            'address' => (10 + $index).' rue de l\'Exemple, 75000 Paris', 'company_profile_id' => $company->id,
            'created_at' => now()->subDays(mt_rand(5, 300)),
        ]), self::PEOPLE, array_keys(self::PEOPLE));

        $statuses = ['accepted', 'accepted', 'accepted', 'sent', 'rejected', 'draft', 'expired'];

        foreach (range(1, 46) as $number) {
            $status = $statuses[array_rand($statuses)];
            $created = now()->subDays(mt_rand(1, 340))->setTime(mt_rand(8, 18), mt_rand(0, 59));
            $this->quote(sprintf('DEV-2026-%04d', $number), $status, $clients[array_rand($clients)], $company, $created, [
                'source' => ['cart', 'quote_request', 'manual'][array_rand(['cart', 'quote_request', 'manual'])],
                'valid_until' => $status === 'sent' ? now()->addDays(30) : $created->copy()->addDays(30),
                'sent_at' => $status === 'draft' ? null : $created->copy()->addDay(),
                'accepted_at' => $status === 'accepted' ? $created->copy()->addDays(3)->min(now()) : null,
            ]);
        }

        foreach (range(1, 4) as $number) {
            $this->quote(sprintf('CMD-2026-%04d', $number), 'received', $clients[$number], $company, now()->subHours($number * 5), [
                'source' => $number % 2 ? 'cart' : 'quote_request',
                'valid_until' => now()->addDays(30),
            ]);
        }
    }

    private function quote(string $number, string $status, Client $client, CompanyProfile $company, $created, array $attributes): void
    {
        $quote = Quote::create($attributes + [
            'quote_number' => $number, 'status' => $status, 'client_id' => $client->id, 'company_profile_id' => $company->id,
            'language' => 'fr', 'created_at' => $created, 'payment_terms' => '100 % à la commande',
        ]);

        $total = 0;
        foreach (range(0, mt_rand(0, 2)) as $position) {
            [$name, $price] = self::PRODUCTS[array_rand(self::PRODUCTS)];
            $quantity = mt_rand(1, 12);
            QuoteItem::create([
                'quote_id' => $quote->id, 'product_name' => $name, 'quantity' => $quantity,
                'unit_price' => $price, 'line_total' => $quantity * $price, 'position' => $position,
            ]);
            $total += $quantity * $price;
        }

        $quote->update(['total_amount' => $total]);
    }
}
