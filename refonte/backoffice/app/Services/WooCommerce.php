<?php

namespace App\Services;

use App\Models\CompanyProfile;
use Illuminate\Support\Facades\Http;

/**
 * Client minimal de l'API REST WooCommerce.
 * Si la société active n'a pas de credentials, les méthodes renvoient des
 * résultats vides (l'app reste fonctionnelle en local sans WooCommerce).
 */
class WooCommerce
{
    public function __construct(private ?CompanyProfile $company = null)
    {
        $this->company ??= active_company();
    }

    public function configured(): bool
    {
        return $this->company
            && filled($this->company->wc_store_url)
            && filled($this->company->wc_consumer_key)
            && filled($this->company->wc_consumer_secret);
    }

    public function request(string $endpoint, array $query = [])
    {
        if (! $this->configured()) {
            return null;
        }

        $base = rtrim($this->company->wc_store_url, '/').'/wp-json/wc/v3/';

        return Http::withBasicAuth($this->company->wc_consumer_key, $this->company->wc_consumer_secret)
            ->timeout(20)
            ->get($base.$endpoint, $query);
    }

    /** Recherche de produits (nom / SKU). */
    public function searchProducts(string $query, int $perPage = 15): array
    {
        $res = $this->request('products', ['search' => $query, 'per_page' => $perPage, 'status' => 'publish']);
        if (! $res || ! $res->ok()) {
            return [];
        }

        return collect($res->json())->map(fn ($p) => [
            'id'         => $p['id'],
            'name'       => $p['name'],
            'price'      => (float) ($p['price'] ?: 0),
            'sku'        => $p['sku'] ?? '',
            'image_url'  => $p['images'][0]['src'] ?? null,
            'type'       => $p['type'] ?? 'simple',
            'permalink'  => $p['permalink'] ?? null,
        ])->all();
    }

    /** Détail d'un produit. */
    public function getProduct(int $id): ?array
    {
        $res = $this->request("products/{$id}");
        if (! $res || ! $res->ok()) {
            return null;
        }
        $p = $res->json();

        return [
            'wc_product_id' => $p['id'],
            'product_name'  => $p['name'],
            'unit_price'    => (float) ($p['price'] ?: 0),
            'sku'           => $p['sku'] ?? '',
            'image_url'     => $p['images'][0]['src'] ?? null,
            'wc_permalink'  => $p['permalink'] ?? null,
            'description'   => strip_tags($p['short_description'] ?? ''),
        ];
    }

    /** Commandes d'un client (par email). */
    public function ordersByEmail(string $email, int $perPage = 20): array
    {
        $res = $this->request('orders', ['search' => $email, 'per_page' => $perPage]);
        if (! $res || ! $res->ok()) {
            return [];
        }

        return $res->json();
    }
}
