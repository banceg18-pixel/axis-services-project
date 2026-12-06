# external-links-whitelist — Domaines externes conservés

> MISSION §28. Liens externes légitimes du site à conserver, avec justification.
> Tout lien externe ouvert dans un nouvel onglet porte `rel="noopener noreferrer"`.

| Domaine | Rôle | Justification | Statut |
|---|---|---|---|
| facebook.com/lecomptoirdelor | Réseau social officiel | Présent dans header/footer du source | Conservé (à remplacer par le compte du client avant prod) |
| instagram.com/comptoir.delor | Réseau social officiel | Présent dans le footer du source | Conservé (à remplacer avant prod) |
| fr-be.trustpilot.com/review/comptoirdelor.be | Avis clients (note 4,3/5) | Widget/lien d'avis du source | Conservé (à remplacer avant prod) |
| maps.google.com / google.com/maps | Itinéraires vers les bureaux | Liens « itinéraire » des fiches bureau | Conservé |
| shop-comptoirdelor.be | **Webshop d'achat** (lingots/pièces) | Le parcours d'ACHAT se fait sur ce webshop externe ; les CTA « acheter » y renvoient (pas de panier sur le site principal) | Conservé (à remplacer par le webshop du client avant prod) |
| goudwisselkantoor.nl / goudwisselkantoor.be | Sites sœurs (NL) | Cibles du sélecteur de langue (Nederlands) | Conservé |
| goldwechselhaus.de | Site sœur (DE) | Cible du sélecteur de langue (Deutsch) | Conservé |
| veiling.goudwisselkantoor.nl | Plateforme d'enchères | « Agenda des prochaines enchères » / médiation vente aux enchères | Conservé |

## Emails du domaine source (données d'identité — MISSION §26)

Les `mailto:` du domaine source vivent **uniquement** dans `config/site.ts`. Aucun
formulaire n'envoie de données vers ces adresses (envois interceptés par le
`MailProvider` local, dossier `.mail-outbox/`).

| Email | Usage source | Statut |
|---|---|---|
| serviceclientele@comptoirdelor.be | Service clients | À remplacer avant production |

_(Complété au fil du crawl : d'autres domaines externes éventuels — Google Maps API,
Sentry, plateformes de paiement/avis — seront ajoutés ici.)_
