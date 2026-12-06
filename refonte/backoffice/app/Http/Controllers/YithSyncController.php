<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\CompanyProfile;
use App\Models\Quote;
use App\Services\WooCommerce;
use Illuminate\Support\Facades\Cache;

class YithSyncController extends Controller
{
    private function cacheKey(): string
    {
        return 'yith_sync_progress_'.(active_company()?->id ?? 0);
    }

    public function sync()
    {
        $company = active_company() ?? CompanyProfile::first();
        $woo = new WooCommerce($company);

        $progress = [
            'status' => 'running', 'message' => 'Récupération des commandes…',
            'customers' => 0, 'imported' => 0, 'updated' => 0, 'skipped' => 0, 'total' => 0,
            'by_source' => ['cart' => 0, 'quote_request' => 0], 'recent' => [], 'error' => null,
        ];
        Cache::put($this->cacheKey(), $progress, 300);

        if (! $woo->configured()) {
            $progress['status'] = 'done';
            $progress['message'] = 'WooCommerce non configuré — rien à importer.';
            Cache::put($this->cacheKey(), $progress, 300);

            return response()->json(['progress' => $progress]);
        }

        try {
            $orders = $woo->request('orders', ['per_page' => 50])?->json() ?? [];
            $progress['total'] = count($orders);

            foreach ($orders as $order) {
                $result = $this->importOrder($company, $order, $progress);
                $progress[$result]++;
            }

            $progress['status'] = 'done';
            $progress['message'] = "Terminé : {$progress['imported']} importés, {$progress['updated']} mis à jour.";
        } catch (\Throwable $e) {
            $progress['status'] = 'error';
            $progress['error'] = $e->getMessage();
            $progress['message'] = '❌ '.$e->getMessage();
        }

        Cache::put($this->cacheKey(), $progress, 300);

        return response()->json(['progress' => $progress]);
    }

    public function status()
    {
        return response()->json(Cache::get($this->cacheKey(), ['status' => 'idle']));
    }

    /** @return 'imported'|'updated'|'skipped' */
    private function importOrder(?CompanyProfile $company, array $order, array &$progress): string
    {
        $billing = $order['billing'] ?? [];
        $email = $billing['email'] ?? null;
        if (! $email) {
            return 'skipped';
        }

        $client = Client::firstOrCreate(
            ['email' => $email, 'company_profile_id' => $company?->id],
            [
                'first_name' => $billing['first_name'] ?? 'Client',
                'last_name'  => $billing['last_name'] ?? '',
                'phone'      => $billing['phone'] ?? null,
                'address'    => trim(($billing['address_1'] ?? '').' '.($billing['city'] ?? '').' '.($billing['postcode'] ?? '').' '.($billing['country'] ?? '')),
                'client_type' => 'particulier',
            ]
        );
        if ($client->wasRecentlyCreated) {
            $progress['customers']++;
        }

        $wcStatus = $order['status'] ?? '';
        $source = str_starts_with($wcStatus, 'ywraq') ? 'quote_request' : 'cart';
        $progress['by_source'][$source]++;

        $quote = Quote::where('wc_order_id', $order['id'])->first();
        $isNew = ! $quote;

        // Une commande déjà traitée ne doit jamais revenir en arrière.
        if ($quote && $quote->status !== 'received') {
            return 'skipped';
        }

        $quote = Quote::updateOrCreate(
            ['wc_order_id' => $order['id']],
            [
                'company_profile_id' => $company?->id,
                'client_id'    => $client->id,
                'quote_number' => 'WC-'.$order['id'],
                'source'       => $source,
                'status'       => 'received',
                'wc_status'    => $wcStatus,
                'total_amount' => (float) ($order['total'] ?? 0),
                'currency'     => $order['currency'] ?? '€',
                'valid_until'  => now()->addDays($company->quote_validity_days ?? 30),
            ]
        );

        $quote->items()->delete();
        foreach (($order['line_items'] ?? []) as $pos => $li) {
            $quote->items()->create([
                'product_name' => $li['name'] ?? 'Produit',
                'quantity'     => $li['quantity'] ?? 1,
                'unit_price'   => (float) ($li['price'] ?? 0),
                'line_total'   => (float) ($li['total'] ?? 0),
                'wc_product_id' => $li['product_id'] ?? null,
                'sku'          => $li['sku'] ?? null,
                'position'     => $pos,
            ]);
        }

        $progress['recent'][] = [
            'wc_order_id' => $order['id'], 'source' => $source,
            'client' => $client->name, 'total' => (float) ($order['total'] ?? 0),
            'currency' => $order['currency'] ?? 'EUR', 'result' => $isNew ? 'imported' : 'updated',
        ];

        return $isNew ? 'imported' : 'updated';
    }
}
