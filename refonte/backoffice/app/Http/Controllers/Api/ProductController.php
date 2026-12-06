<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Services\WooCommerce;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function search(Request $request, WooCommerce $woo)
    {
        $q = trim((string) $request->query('q', ''));
        if (Str::length($q) < 2) {
            return response()->json(['results' => []]);
        }

        return response()->json(['results' => $woo->searchProducts($q)]);
    }

    public function import(Request $request, WooCommerce $woo)
    {
        $id = (int) $request->input('id');
        $product = $woo->getProduct($id);

        if (! $product) {
            return response()->json(['ok' => false, 'error' => 'Produit introuvable ou WooCommerce non configuré.'], 422);
        }

        // Cache l'image localement (indispensable pour le PDF).
        if (! empty($product['image_url'])) {
            $product['image_path'] = $this->cacheImage($product['image_url']);
        }

        return response()->json(['ok' => true, 'product' => $product]);
    }

    public function clientProducts(Client $client, WooCommerce $woo)
    {
        $orders = $woo->ordersByEmail($client->email);

        $items = collect($orders)
            ->flatMap(fn ($o) => $o['line_items'] ?? [])
            ->map(fn ($li) => [
                'wc_product_id' => $li['product_id'] ?? null,
                'name'          => $li['name'] ?? '',
                'price'         => (float) ($li['price'] ?? 0),
                'sku'           => $li['sku'] ?? '',
                'image_url'     => $li['image']['src'] ?? null,
            ])
            ->unique('name')
            ->values();

        return response()->json(['results' => $items]);
    }

    private function cacheImage(string $url): ?string
    {
        try {
            $res = Http::timeout(15)->get($url);
            if (! $res->ok()) {
                return null;
            }
            $ext = pathinfo(parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION) ?: 'jpg';
            $path = 'items/'.Str::random(40).'.'.$ext;
            Storage::disk('public')->put($path, $res->body());

            return $path;
        } catch (\Throwable $e) {
            return null;
        }
    }
}
