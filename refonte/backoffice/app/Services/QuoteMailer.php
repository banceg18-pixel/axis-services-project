<?php

namespace App\Services;

use App\Models\CompanyProfile;
use App\Models\Quote;
use Illuminate\Contracts\Mail\Mailer;
use Illuminate\Support\Facades\Mail;

class QuoteMailer
{
    /** Envoie le devis au client (templates FR/DE paramétrables). */
    public function sendQuote(Quote $quote): void
    {
        $company = $quote->companyProfile ?? active_company();
        $de = $quote->language === 'de';

        $subject = $this->render($de ? $company->email_quote_subject_de : $company->email_quote_subject, $quote);
        $body    = $this->render($de ? $company->email_quote_body_de : $company->email_quote_body, $quote);

        $this->dispatch($quote, $subject ?: "Votre devis {$quote->quote_number}", $body);
    }

    /** Envoie les instructions de virement (RIB). */
    public function sendPayment(Quote $quote, int $percent = 100): void
    {
        $company = $quote->companyProfile ?? active_company();
        $de = $quote->language === 'de';

        $subject = $this->render($de ? $company->email_payment_subject_de : $company->email_payment_subject, $quote);
        $body    = $this->render($de ? $company->email_payment_body_de : $company->email_payment_body, $quote, $percent);

        $this->dispatch($quote, $subject ?: "Instructions de paiement {$quote->quote_number}", $body);
    }

    /** Prévient l'administrateur et le client. Un échec d'envoi ne bloque jamais la réponse du client. */
    public function sendAccepted(Quote $quote): void
    {
        $company = $quote->companyProfile ?? active_company();
        $de = $quote->language === 'de';

        try {
            if ($company?->admin_email) {
                $subject = $this->render($company->email_admin_accept_subject, $quote) ?: "Devis {$quote->quote_number} accepté";
                $body = $this->render($company->email_admin_accept_body, $quote) ?: "Le devis {$quote->quote_number} a été accepté.";
                $this->send($company, $company->admin_email, $subject, $body);
            }

            if ($to = $quote->client?->email) {
                $subject = $this->render($de ? $company?->email_client_accept_subject_de : $company?->email_client_accept_subject, $quote);
                $body = $this->render($de ? $company?->email_client_accept_body_de : $company?->email_client_accept_body, $quote);
                $this->send($company, $to, $subject ?: "Confirmation {$quote->quote_number}", $body ?: "Merci, votre devis {$quote->quote_number} est confirmé.");
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }

    /**
     * Commande ou demande de contact reçue du site public : prévient l'administrateur et,
     * pour une commande, envoie au client son récapitulatif. Un échec d'envoi est seulement journalisé.
     */
    public function sendSiteRequest(Quote $quote): void
    {
        $company = $quote->companyProfile ?? active_company();
        $client = $quote->client;
        $isOrder = $quote->source === 'cart';
        $lines = $quote->items->map(fn ($i) => sprintf('- %s × %s : %s %s',
            (float) $i->quantity, $i->product_name, format_price($i->line_total), $quote->currency))->implode("\n");
        $total = format_price($quote->total_amount).' '.$quote->currency;

        try {
            if ($company?->admin_email) {
                $this->send($company, $company->admin_email,
                    ($isOrder ? 'Nouvelle commande ' : 'Nouvelle demande de contact ').$quote->quote_number.' — '.$client?->name,
                    implode("\n", array_filter([
                        'Client : '.$client?->name.' <'.$client?->email.'>',
                        $client?->phone ? 'Téléphone : '.$client->phone : null,
                        $lines ? "\n".$lines."\nTotal HT : ".$total : null,
                        "\n".$quote->notes,
                        "\nVoir dans le back-office : ".route('quotes.show', $quote),
                    ])));
            }

            if ($isOrder && $client?->email) {
                $this->send($company, $client->email, "Votre commande {$quote->quote_number} — ".($company->company_name ?? 'Simon Transit'),
                    "Bonjour {$client->name},\n\nMerci pour votre commande {$quote->quote_number}.\n\n{$lines}\nTotal HT : {$total}\n\n"
                    ."Votre paiement par virement est en cours de traitement. Notre équipe vous recontacte pour organiser la livraison.\n\n"
                    ."Cordialement,\n".($company->company_name ?? 'Simon Transit'));
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }

    private function dispatch(Quote $quote, string $subject, ?string $body): void
    {
        $to = $quote->client?->email;
        if (! $to) {
            return;
        }

        $this->send($quote->companyProfile ?? active_company(), $to, $subject, $body);
    }

    private function send(?CompanyProfile $company, string $to, string $subject, ?string $body): void
    {
        // MAIL_MAILER=log en local → écrit dans storage/logs/laravel.log (aucun envoi réel).
        $this->mailerFor($company)->html(nl2br(e($body ?? '')), function ($message) use ($company, $to, $subject) {
            $message->to($to)->subject($subject);

            if ($company?->hasSmtp() && $company->mail_from_address) {
                $message->from($company->mail_from_address, $company->mail_from_name ?: $company->company_name);
            }
        });
    }

    /** Le serveur SMTP du profil de société prime sur la configuration générale. */
    public function mailerFor(?CompanyProfile $company): Mailer
    {
        if (! $company?->hasSmtp()) {
            return Mail::mailer();
        }

        return Mail::build([
            'transport'  => 'smtp',
            'host'       => $company->mail_host,
            'port'       => $company->mail_port ?: 587,
            'encryption' => $company->mail_encryption ?: null,
            'username'   => $company->mail_username,
            'password'   => $company->mail_password,
        ]);
    }

    /** Remplace les variables {{...}} du template. */
    private function render(?string $template, Quote $quote, int $percent = 100): ?string
    {
        if (! $template) {
            return null;
        }

        $company = $quote->companyProfile ?? active_company();
        $amount  = $quote->total_amount * $percent / 100;

        $vars = [
            '{{client_name}}'   => $quote->client?->name,
            '{{quote_number}}'  => $quote->quote_number,
            '{{quote_link}}'    => $quote->publicUrl(),
            '{{total}}'         => format_price($quote->total_amount).' '.$quote->currency,
            '{{amount}}'        => format_price($amount).' '.$quote->currency,
            '{{company_name}}'  => $company->company_name ?? '',
            '{{rib_titulaire}}' => $company->rib_titulaire ?? '',
            '{{rib_iban}}'      => $company->rib_iban ?? '',
            '{{rib_bic}}'       => $company->rib_bic ?? '',
        ];

        return strtr($template, $vars);
    }
}
