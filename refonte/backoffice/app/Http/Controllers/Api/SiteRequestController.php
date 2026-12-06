<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\CompanyProfile;
use App\Models\Quote;
use App\Services\QuoteMailer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Reçoit les commandes (panier) et les demandes de contact du site public
 * Next.js. Elles arrivent dans « Commandes » au statut Reçu, comme les
 * commandes WooCommerce importées.
 */
class SiteRequestController extends Controller
{
    public function store(Request $request, QuoteMailer $mailer)
    {
        $key = (string) config('services.site.key');
        if ($key === '') {
            return response()->json(['error' => 'SITE_API_KEY non configurée.'], 503);
        }
        if (! hash_equals($key, (string) $request->bearerToken())) {
            return response()->json(['error' => 'Clé invalide.'], 401);
        }

        $data = $request->validate([
            'type'                => 'required|in:order,contact',
            'ref'                 => 'required|string|max:60',
            'customer.firstName'  => 'required|string|max:120',
            'customer.lastName'   => 'nullable|string|max:120',
            'customer.email'      => 'required|email|max:200',
            'customer.phone'      => 'nullable|string|max:40',
            'items'               => 'required_if:type,order|array|max:50',
            'items.*.name'        => 'required|string|max:255',
            'items.*.sku'         => 'nullable|string|max:255',
            'items.*.url'         => 'nullable|url|max:255',
            'items.*.quantity'    => 'required|integer|min:1|max:99',
            'items.*.unitPrice'   => 'required|numeric|min:0',
            'need'                => 'nullable|string|max:120',
            'message'             => 'nullable|string|max:5000',
            'note'                => 'nullable|string|max:500',
        ]);

        $company = active_company() ?? CompanyProfile::first();
        $customer = $data['customer'];
        $isOrder = $data['type'] === 'order';

        $quote = DB::transaction(function () use ($company, $customer, $data, $isOrder) {
            $client = Client::withoutGlobalScopes()->firstOrCreate(
                ['email' => mb_strtolower($customer['email']), 'company_profile_id' => $company?->id],
                [
                    'first_name'  => $customer['firstName'],
                    'last_name'   => $customer['lastName'] ?? '',
                    'phone'       => $customer['phone'] ?? null,
                    'client_type' => 'particulier',
                ]
            );

            $items = collect($data['items'] ?? [])->values();
            $notes = $isOrder
                ? 'Commande passée sur le site. '.($data['note'] ?? '')
                : implode("\n", array_filter([
                    'Demande de contact du site.',
                    ! empty($data['need']) ? 'Besoin : '.$data['need'] : null,
                    ! empty($customer['phone']) ? 'Téléphone : '.$customer['phone'] : null,
                    $data['message'] ?? null,
                ]));

            $quote = Quote::create([
                'company_profile_id' => $company?->id,
                'client_id'    => $client->id,
                'quote_number' => $data['ref'],
                'source'       => $isOrder ? 'cart' : 'quote_request',
                'status'       => 'received',
                'wc_status'    => $isOrder ? 'site-order' : 'site-contact',
                'total_amount' => $items->sum(fn ($i) => $i['quantity'] * $i['unitPrice']),
                'currency'     => $company->currency ?? '€',
                'valid_until'  => now()->addDays($company->quote_validity_days ?? 30),
                'notes'        => trim($notes),
            ]);

            foreach ($items as $pos => $item) {
                $quote->items()->create([
                    'product_name' => $item['name'],
                    'quantity'     => $item['quantity'],
                    'unit_price'   => $item['unitPrice'],
                    'line_total'   => $item['quantity'] * $item['unitPrice'],
                    'sku'          => $item['sku'] ?? null,
                    'wc_permalink' => $item['url'] ?? null,
                    'position'     => $pos,
                ]);
            }

            return $quote;
        });

        $mailer->sendSiteRequest($quote->load('items', 'client', 'companyProfile'));

        return response()->json(['ok' => true, 'id' => $quote->id, 'number' => $quote->quote_number], 201);
    }
}
