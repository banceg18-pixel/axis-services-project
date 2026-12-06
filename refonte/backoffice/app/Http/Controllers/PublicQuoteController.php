<?php

namespace App\Http\Controllers;

use App\Models\Quote;
use App\Services\QuoteMailer;
use App\Services\QuotePdf;

class PublicQuoteController extends Controller
{
    public function show(string $token, QuotePdf $pdf)
    {
        $quote = Quote::with(['client', 'items', 'companyProfile'])->where('public_token', $token)->firstOrFail();
        $company = $quote->companyProfile ?? active_company();
        $totals = $pdf->totals($quote);

        return view('public.quote', compact('quote', 'company', 'totals'));
    }

    public function accept(string $token, QuoteMailer $mailer)
    {
        $quote = Quote::with(['client', 'companyProfile'])->where('public_token', $token)->firstOrFail();

        if ($quote->awaitsClientResponse()) {
            $quote->update(['status' => 'accepted', 'accepted_at' => now()]);
            $mailer->sendAccepted($quote);
        }

        return redirect()->route('public.quote', $token);
    }

    public function reject(string $token)
    {
        $quote = Quote::where('public_token', $token)->firstOrFail();

        if ($quote->awaitsClientResponse()) {
            $quote->update(['status' => 'rejected', 'rejected_at' => now()]);
        }

        return redirect()->route('public.quote', $token);
    }
}
