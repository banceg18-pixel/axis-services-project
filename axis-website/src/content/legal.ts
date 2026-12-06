import { legal, site } from '@/data/site';
import type { Locale } from '@/i18n/config';

/** a paragraph, or label/value rows (the company's details) */
export type LegalBlock = string | { rows: [label: string, value: string][] };
export type LegalDoc = {
  title: string;
  description: string;
  updated: string;
  sections: { title: string; blocks: LegalBlock[] }[];
};

const UPDATED: Record<Locale, string> = { fr: 'Dernière mise à jour : 3 octobre 2026', en: 'Last updated: October 3, 2026' };

/** shown wherever a detail of `legal` / `site` hasn't been filled in yet */
export const MISSING: Record<Locale, string> = { fr: '[à compléter]', en: '[to be completed]' };

/**
 * The legal notice and the privacy policy, in both languages. The company's
 * details come from `legal` and `site` in data/site.ts; the privacy policy
 * describes what the site actually does — e-mails sent through Resend, calls
 * booked into the company's Google Calendar (Meet or phone), the
 * host's technical logs, the country used to pick the language, and no
 * cookies at all.
 */
export function getLegal(lang: Locale): { notice: LegalDoc; privacy: LegalDoc } {
  const v = (value: string) => value || MISSING[lang];
  const soleTrader = /^(ei|eirl|micro)/i.test(legal.legalForm);
  const email = v(site.email);
  const phone = v(site.phones[0] ?? '');
  const company = legal.companyName;

  if (lang === 'en') {
    return {
      notice: {
        title: 'Legal notice',
        description: `Legal information about the publisher and host of the ${company} website.`,
        updated: UPDATED.en,
        sections: [
          {
            title: 'Publisher',
            blocks: [
              {
                rows: [
                  ['Company name', company],
                  ['Legal form', v(legal.legalForm)],
                  ...(soleTrader ? [] : ([['Share capital', v(legal.capital)]] as [string, string][])),
                  ['Registered office', v(legal.address)],
                  ['Registration', v(legal.registration)],
                  ['VAT number', v(legal.vat)],
                  ['Email', email],
                  ['Phone', phone],
                ],
              },
            ],
          },
          { title: 'Publication director', blocks: [{ rows: [['Name', v(legal.publicationDirector)]] }] },
          {
            title: 'Hosting',
            blocks: [
              {
                rows: [
                  ['Host', v(legal.host.name)],
                  ['Address', v(legal.host.address)],
                  ['Phone', v(legal.host.phone)],
                ],
              },
            ],
          },
          {
            title: 'Intellectual property',
            blocks: [
              `Unless stated otherwise, the content of this website (text, logo, layouts and graphics) belongs to ${company} or is used with its authors' permission. Any reproduction or reuse, in whole or in part, without prior written consent is prohibited.`,
              'The photographs come from Unsplash and are used under the Unsplash license.',
            ],
          },
          {
            title: 'Liability',
            blocks: [
              `${company} takes care to publish accurate, up-to-date information but cannot guarantee that the content of this site is complete or free of errors. Links to third-party websites are provided for convenience; ${company} is not responsible for their content.`,
            ],
          },
          {
            title: 'Personal data',
            blocks: ['How your personal data is handled is described in our privacy policy, linked at the bottom of every page.'],
          },
          { title: 'Governing law', blocks: ['This legal notice is governed by French law.'] },
        ],
      },
      privacy: {
        title: 'Privacy policy',
        description: `What personal data ${company} collects through this website, why, and how to exercise your rights.`,
        updated: UPDATED.en,
        sections: [
          {
            title: 'Who is responsible for your data',
            blocks: [
              `The data controller is ${company}, ${v(legal.address)}. For any question about your data, write to us at ${email}.`,
            ],
          },
          {
            title: 'What we collect',
            blocks: [
              'Contact form: your name, your company and its size, your email address and your message.',
              "Online booking: when you book a call, your name, email address, company, phone number if given and chosen time are saved as an event in the Axis Services Google Calendar, which sends you an invitation. For a Google Meet call, Google creates the meeting link. What you tell us about your project, and any documents you attach, are filed in a private folder on the Axis Services Google Drive, to prepare the call.",
              'Emails: whatever information you choose to send us.',
              'Browsing: our host processes technical data (IP address, browser type, pages visited) needed to run and secure the site. Your country, inferred from your IP address, is only used to show the site in the right language; we do not store it.',
            ],
          },
          {
            title: 'Why, and on what basis',
            blocks: [
              'To answer your requests and prepare a possible collaboration: steps taken at your request before entering into a contract (GDPR art. 6(1)(b)) and our legitimate interest in replying to the companies that contact us (art. 6(1)(f)).',
              'To keep the site running and secure: our legitimate interest (art. 6(1)(f)).',
              'Your data is never sold, nor used for advertising.',
            ],
          },
          {
            title: 'Who has access',
            blocks: [
              `Only the ${company} team. Our technical providers only access it to deliver their service: the site's host, Resend for delivering e-mails, and Google (Calendar, Meet and Drive) for bookings. Where one of them processes data outside the European Union, the transfer is covered by appropriate safeguards (a European Commission adequacy decision or standard contractual clauses).`,
            ],
          },
          {
            title: 'How long we keep it',
            blocks: [
              'Data about a request is kept for as long as it takes to handle it, then for at most 3 years after our last exchange, unless we start working together, in which case it is kept for as long as the law requires.',
            ],
          },
          {
            title: 'Your rights',
            blocks: [
              `You have the right to access, correct and erase your data, to restrict or object to its processing, and to data portability. To exercise them, write to us at ${email}; we reply within one month.`,
              'If you believe your rights have not been respected, you can lodge a complaint with the CNIL, the French data protection authority (www.cnil.fr).',
            ],
          },
          {
            title: 'Cookies',
            blocks: [
              'This site sets no advertising or audience-measurement cookies and uses no tracking tools.',
            ],
          },
          { title: 'Changes', blocks: ['This policy may change; the date of its last update is shown at the top of this page.'] },
        ],
      },
    };
  }

  return {
    notice: {
      title: 'Mentions légales',
      description: `Informations légales sur l'éditeur et l'hébergeur du site ${company}.`,
      updated: UPDATED.fr,
      sections: [
        {
          title: 'Éditeur du site',
          blocks: [
            {
              rows: [
                ['Raison sociale', company],
                ['Forme juridique', v(legal.legalForm)],
                ...(soleTrader ? [] : ([['Capital social', v(legal.capital)]] as [string, string][])),
                ['Siège social', v(legal.address)],
                ['Immatriculation', v(legal.registration)],
                ['N° de TVA intracommunautaire', v(legal.vat)],
                ['E-mail', email],
                ['Téléphone', phone],
              ],
            },
          ],
        },
        { title: 'Directeur de la publication', blocks: [{ rows: [['Nom', v(legal.publicationDirector)]] }] },
        {
          title: 'Hébergement',
          blocks: [
            {
              rows: [
                ['Hébergeur', v(legal.host.name)],
                ['Adresse', v(legal.host.address)],
                ['Téléphone', v(legal.host.phone)],
              ],
            },
          ],
        },
        {
          title: 'Propriété intellectuelle',
          blocks: [
            `Sauf mention contraire, les contenus de ce site (textes, logo, mises en page et éléments graphiques) appartiennent à ${company} ou sont utilisés avec l'autorisation de leurs auteurs. Toute reproduction ou réutilisation, totale ou partielle, sans autorisation écrite préalable est interdite.`,
            "Les photographies proviennent d'Unsplash et sont utilisées conformément à la licence Unsplash.",
          ],
        },
        {
          title: 'Responsabilité',
          blocks: [
            `${company} veille à publier des informations exactes et à jour, mais ne peut garantir que les contenus de ce site sont complets ou exempts d'erreurs. Les liens vers des sites tiers sont fournis à titre indicatif ; ${company} n'est pas responsable de leur contenu.`,
          ],
        },
        {
          title: 'Données personnelles',
          blocks: ['Le traitement de vos données personnelles est décrit dans notre politique de confidentialité, accessible en bas de chaque page.'],
        },
        { title: 'Droit applicable', blocks: ['Les présentes mentions légales sont régies par le droit français.'] },
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      description: `Les données personnelles que ${company} collecte via ce site, pourquoi, et comment exercer vos droits.`,
      updated: UPDATED.fr,
      sections: [
        {
          title: 'Qui est responsable de vos données',
          blocks: [
            `Le responsable du traitement est ${company}, ${v(legal.address)}. Pour toute question sur vos données, écrivez-nous à ${email}.`,
          ],
        },
        {
          title: 'Les données collectées',
          blocks: [
            "Formulaire de contact : votre nom, votre entreprise et sa taille, votre adresse e-mail et votre message.",
            "Prise de rendez-vous : lorsque vous réservez un appel, votre nom, votre adresse e-mail, votre entreprise, votre téléphone le cas échéant et le créneau choisi sont enregistrés dans l'agenda Google d'Axis Services, qui vous envoie une invitation. Pour une visio Google Meet, Google génère le lien de la réunion. Ce que vous nous dites de votre projet, et les documents que vous joignez, sont rangés dans un dossier privé du Google Drive d'Axis Services, pour préparer l'appel.",
            'Échanges par e-mail : les informations que vous choisissez de nous transmettre.',
            "Navigation : notre hébergeur traite des données techniques (adresse IP, type de navigateur, pages consultées) nécessaires au fonctionnement et à la sécurité du site. Votre pays, déduit de l'adresse IP, sert uniquement à afficher le site dans la bonne langue ; nous ne le conservons pas.",
          ],
        },
        {
          title: 'Pourquoi, et sur quelle base',
          blocks: [
            "Répondre à vos demandes et préparer un éventuel accompagnement : mesures précontractuelles prises à votre demande (art. 6.1.b du RGPD) et notre intérêt légitime à répondre aux entreprises qui nous contactent (art. 6.1.f).",
            'Assurer le fonctionnement et la sécurité du site : notre intérêt légitime (art. 6.1.f).',
            'Vos données ne sont jamais vendues, ni utilisées à des fins publicitaires.',
          ],
        },
        {
          title: 'Qui y a accès',
          blocks: [
            `Uniquement l'équipe ${company}. Nos prestataires techniques n'y accèdent que pour fournir leur service : l'hébergeur du site, Resend pour l'acheminement des e-mails, et Google (Agenda, Meet et Drive) pour les rendez-vous. Lorsque l'un d'eux traite des données hors de l'Union européenne, le transfert est encadré par des garanties appropriées (décision d'adéquation de la Commission européenne ou clauses contractuelles types).`,
          ],
        },
        {
          title: 'Durée de conservation',
          blocks: [
            "Les données liées à une demande sont conservées le temps de la traiter, puis au plus 3 ans après notre dernier échange, sauf si nous travaillons ensemble, auquel cas elles sont conservées pendant la durée imposée par la loi.",
          ],
        },
        {
          title: 'Vos droits',
          blocks: [
            `Vous disposez d'un droit d'accès, de rectification et d'effacement de vos données, d'un droit à la limitation et d'opposition à leur traitement, ainsi que d'un droit à la portabilité. Pour les exercer, écrivez-nous à ${email} ; nous vous répondons sous un mois.`,
            "Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (www.cnil.fr).",
          ],
        },
        {
          title: 'Cookies',
          blocks: [
            "Ce site ne dépose aucun cookie publicitaire ni de mesure d'audience, et n'utilise aucun outil de suivi.",
          ],
        },
        { title: 'Modifications', blocks: ['Cette politique peut évoluer ; la date de sa dernière mise à jour figure en haut de cette page.'] },
      ],
    },
  };
}
