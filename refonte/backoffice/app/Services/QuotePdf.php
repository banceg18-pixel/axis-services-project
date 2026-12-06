<?php

namespace App\Services;

use App\Models\Quote;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as PdfInstance;

class QuotePdf
{
    /** Construit le PDF d'un devis (DomPDF). */
    public function make(Quote $quote): PdfInstance
    {
        $quote->loadMissing(['client', 'items', 'companyProfile']);
        $company = $quote->companyProfile ?? active_company();

        $data = array_merge(
            ['quote' => $quote, 'company' => $company, 'lang' => $quote->language],
            $this->totals($quote)
        );

        $template = $company->pdf_template ?? 'moderne';

        return Pdf::loadView('pdf.quote', array_merge($data, ['template' => $template]))
            ->setPaper('a4');
    }

    /** Calcul des totaux (HT / remise / livraison / TVA / TTC). */
    public function totals(Quote $quote): array
    {
        $subtotal = $quote->items->sum('line_total');
        $discount = $subtotal * ((float) $quote->discount_percent) / 100;
        $shipping = (float) $quote->shipping_amount;
        $taxRate  = (float) ($quote->tax_rate_override ?? 0);
        $taxable  = ($subtotal - $discount) + $shipping;
        $tax      = $taxable * $taxRate / 100;
        $total    = $taxable + $tax;

        return compact('subtotal', 'discount', 'shipping', 'taxRate', 'taxable', 'tax', 'total');
    }
}
