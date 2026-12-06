<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Quote;
use App\Services\QuoteMailer;
use App\Services\QuotePdf;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class QuoteController extends Controller
{
    public function index(Request $request)
    {
        Quote::expireOverdue();

        // Commandes = demandes reçues à traiter ; Devis = tout ce qui a été préparé ou envoyé.
        $view = $request->string('view')->toString() === 'quotes' ? 'quotes' : 'orders';
        $search = $request->string('search')->toString();
        $status = $view === 'quotes' ? $request->string('status')->toString() : '';
        $source = $request->string('source')->toString();
        $ribSent = $request->string('rib_sent')->toString();
        $sort = $request->string('sort')->toString() ?: 'created_at';
        $dir = $request->string('dir')->toString() === 'asc' ? 'asc' : 'desc';

        $allowedSort = ['quote_number', 'total_amount', 'status', 'created_at'];
        if (! in_array($sort, $allowedSort, true)) {
            $sort = 'created_at';
        }

        $quotes = Quote::with('client')
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('quote_number', 'like', "%{$search}%")
                        ->orWhereHas('client', fn ($c) => $c
                            ->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%"));
                });
            })
            ->when($view === 'orders', fn ($q) => $q->where('status', 'received'))
            ->when($view === 'quotes', fn ($q) => $q->where('status', '!=', 'received'))
            ->when(in_array($status, ['draft', 'sent', 'accepted', 'rejected', 'expired'], true), fn ($q) => $q->where('status', $status))
            ->when($source, fn ($q) => $q->where('source', $source))
            ->when($ribSent !== '', fn ($q) => $q->where('rib_sent', $ribSent === 'yes'))
            ->orderBy($sort, $dir)
            ->get();

        return view('quotes.index', compact('quotes', 'view', 'search', 'status', 'source', 'ribSent', 'sort', 'dir'));
    }

    public function create(Request $request)
    {
        $clients = Client::orderBy('first_name')->get(['id', 'first_name', 'last_name', 'email', 'client_type']);
        $clientsList = $clients->map(fn ($c) => [
            'id' => $c->id, 'name' => $c->name, 'email' => $c->email, 'type' => $c->client_type,
        ]);
        $clientTypes = $clients->pluck('client_type', 'id');
        $preselect = $request->integer('client_id') ?: 0;

        $c = active_company();
        $brackets = [
            ['max' => $c?->shipping_br_1_max, 'fr' => $c?->shipping_br_1_fr, 'de' => $c?->shipping_br_1_de],
            ['max' => $c?->shipping_br_2_max, 'fr' => $c?->shipping_br_2_fr, 'de' => $c?->shipping_br_2_de],
            ['max' => $c?->shipping_br_3_max, 'fr' => $c?->shipping_br_3_fr, 'de' => $c?->shipping_br_3_de],
            ['max' => null, 'fr' => $c?->shipping_br_4_fr, 'de' => $c?->shipping_br_4_de],
        ];

        return view('quotes.create', compact('clientsList', 'clientTypes', 'preselect', 'brackets'));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'client_id'        => ['required', 'exists:clients,id'],
            'items'            => ['required', 'array', 'min:1'],
            'items.*.product_name' => ['required', 'string'],
            'items.*.quantity'     => ['required', 'numeric', 'min:0'],
            'items.*.unit_price'   => ['required', 'numeric', 'min:0'],
            'shipping_amount'  => ['nullable', 'numeric', 'min:0'],
            'tax_rate_override' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'discount_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'valid_until'      => ['nullable', 'date'],
            'payment_terms'    => ['nullable', 'string'],
            'payment_percent'  => ['nullable', 'integer', 'min:1', 'max:100'],
            'language'         => ['nullable', 'in:fr,de'],
            'notes'            => ['nullable', 'string'],
        ]);

        $subtotal = collect($data['items'])->sum(fn ($i) => (float) $i['quantity'] * (float) $i['unit_price']);
        $discount = $subtotal * ((float) ($data['discount_percent'] ?? 0)) / 100;
        $shipping = (float) ($data['shipping_amount'] ?? 0);
        $taxRate  = (float) ($data['tax_rate_override'] ?? 0);
        $taxable  = ($subtotal - $discount) + $shipping;
        $total    = $taxable * (1 + $taxRate / 100);

        $company = active_company();
        $prefix  = $company->invoice_prefix ?? 'DEV';
        $number  = Quote::nextNumber($prefix);

        $quote = Quote::create([
            'company_profile_id' => $company?->id,
            'client_id'          => $data['client_id'],
            'quote_number'       => $number,
            'source'             => 'manual',
            'status'             => 'draft',
            'total_amount'       => round($total, 2),
            'currency'           => $company->currency ?? '€',
            'valid_until'        => $data['valid_until'] ?? now()->addDays($company->quote_validity_days ?? 30),
            'language'           => $data['language'] ?? 'fr',
            'payment_terms'      => $data['payment_terms'] ?? null,
            'payment_percent'    => $data['payment_percent'] ?? 100,
            'discount_percent'   => $data['discount_percent'] ?? 0,
            'shipping_amount'    => $shipping,
            'tax_rate_override'  => $taxRate,
            'notes'              => $data['notes'] ?? null,
        ]);

        foreach (array_values($data['items']) as $pos => $item) {
            $file = $request->file("items.$pos.image_file");
            $imagePath = $item['image_path'] ?? null;
            if ($file) {
                $imagePath = $file->store('items', 'public');
            }

            $quote->items()->create([
                'product_name' => $item['product_name'],
                'description'  => $item['description'] ?? null,
                'quantity'     => $item['quantity'],
                'unit_price'   => $item['unit_price'],
                'line_total'   => (float) $item['quantity'] * (float) $item['unit_price'],
                'wc_product_id' => $item['wc_product_id'] ?? null,
                'variation_id' => $item['variation_id'] ?? null,
                'sku'          => $item['sku'] ?? null,
                'image_path'   => $imagePath,
                'image_url'    => $item['image_url'] ?? null,
                'wc_permalink' => $item['wc_permalink'] ?? null,
                'position'     => $pos,
            ]);
        }

        return $this->redirectAfterCreate($request, route('quotes.show', $quote), 'Devis créé.');
    }

    public function show(Quote $quote, QuotePdf $pdf)
    {
        $quote->load(['client', 'items']);
        $totals = $pdf->totals($quote);

        return view('quotes.show', compact('quote', 'totals'));
    }

    public function destroy(Quote $quote)
    {
        $list = $quote->status === 'received' ? [] : ['view' => 'quotes'];
        $quote->delete();

        return redirect()->route('quotes.index', $list)->with('success', 'Devis supprimé.');
    }

    public function updateLanguage(Request $request, Quote $quote)
    {
        $request->validate(['language' => ['required', 'in:fr,de']]);
        $quote->update(['language' => $request->input('language')]);

        return back()->with('success', 'Langue du devis mise à jour.');
    }

    public function send(Quote $quote, QuoteMailer $mailer)
    {
        if ($failure = $this->deliver(fn () => $mailer->sendQuote($quote), $quote)) {
            return $failure;
        }

        if (in_array($quote->status, ['received', 'draft', 'expired'])) {
            // Un devis renvoyé après sa date de validité repart pour une nouvelle période.
            $validity = $quote->isExpired() ? now()->addDays($quote->companyProfile?->quote_validity_days ?? 30) : $quote->valid_until;
            $quote->update(['status' => 'sent', 'sent_at' => now(), 'valid_until' => $validity]);
        }

        return back()->with('success', 'Devis envoyé par email au client.');
    }

    public function sendPayment(Quote $quote, QuoteMailer $mailer)
    {
        if ($failure = $this->deliver(fn () => $mailer->sendPayment($quote, $quote->payment_percent ?? 100), $quote)) {
            return $failure;
        }

        $quote->update(['rib_sent' => true]);

        return back()->with('success', 'Instructions de virement (RIB) envoyées.');
    }

    public function confirmPayment(Request $request, Quote $quote, QuoteMailer $mailer)
    {
        $percent = $request->validate(['payment_percent' => ['required', 'integer', 'min:1', 'max:100']])['payment_percent'];

        if ($failure = $this->deliver(fn () => $mailer->sendPayment($quote, $percent), $quote)) {
            return $failure;
        }

        $quote->update(['rib_sent' => true, 'payment_percent' => $percent]);

        return back()->with('success', "Instructions de virement envoyées ({$percent} %).");
    }

    /** Envoie un e-mail ; renvoie la redirection d'erreur si l'envoi échoue, rien sinon. */
    private function deliver(\Closure $send, Quote $quote)
    {
        if (! $quote->client?->email) {
            return back()->with('error', "Ce devis n'a pas de client avec une adresse e-mail.");
        }

        try {
            $send();
        } catch (\Throwable $e) {
            report($e);

            return back()->with('error', "L'e-mail n'a pas pu être envoyé. Vérifiez la configuration dans Système, onglet E-mails.");
        }

        return null;
    }

    public function pdf(Quote $quote, QuotePdf $pdf)
    {
        return $pdf->make($quote)->download($quote->quote_number.'.pdf');
    }

    public function pdfPreview(Quote $quote, QuotePdf $pdf)
    {
        return $pdf->make($quote)->stream($quote->quote_number.'.pdf');
    }
}
