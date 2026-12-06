# Interactions — QuickConfort

## Navigation
- Desktop (≥ 1280px) : nav horizontale — **Nos solutions · À propos · Nos conseillers · Actualités · Contact** + bouton « Simuler mon prêt ». Le logo renvoie à l'accueil.
- Mobile (< 1280px) : le hamburger ouvre un overlay avec les mêmes liens. Fermeture au clic sur un lien, et avec Échap. Défilement du corps verrouillé à l'ouverture.
- Nav transparente (texte/logo blancs) sur le hero sombre de l'accueil ; sur fond clair (texte/logo navy) sur les pages internes.

## Boutons / CTA (chaque CTA pointe vers une vraie destination)
| Libellé | Destination |
|---|---|
| Simuler mon prêt (header, hero, CTA bands, footer) | `/simulation` |
| En savoir plus (à propos) | `/a-propos` |
| Voir toutes nos solutions | `/solutions` |
| Découvrir (carte solution) | `/solutions/<slug>` |
| Voir tous les conseillers | `/conseillers` |
| Voir toutes les actualités | `/actualites` |
| Lire l'article (carte actualité) | `/actualites/<slug>` |
| Toutes nos solutions / Tous les conseillers / Toutes les actualités (retour) | page liste |

## Simulateur (`Simulator`)
Curseurs : montant du prêt, durée (ans), taux annuel. Calcule en temps réel la
mensualité (hors assurance), le coût des intérêts et le coût total via la formule
d'amortissement. Montants formatés en euros (`fr-FR`). CTA → `/simulation`.

## Demande de financement (`DemandeModal`)
Modale animée ouverte depuis le simulateur (« Créer mon dossier », pré-remplie avec le
montant) ou via `DemandeFlow`. Parcours en 3 étapes, transitions animées entre les étapes :
1. **Projet** — type de projet*, montant*, apport.
2. **Profil** — situation professionnelle*, revenus nets du foyer*, crédits en cours.
3. **Coordonnées** — prénom*, nom*, e-mail*, téléphone*, consentement RGPD*.
Validation par étape (blocage tant qu'un champ requis est invalide) ; écran de
confirmation à l'envoi. Envoi via `lib/submitForm.ts` (kind `financing`).

## Formulaires
### Contact (`/contact`)
Champs : Nom complet*, E-mail*, Téléphone, Votre projet (select), Message. Bouton **Envoyer le message**.
Validation : nom + e-mail requis (format e-mail). États : inactif → envoi → succès / erreur.

### Newsletter (détail actualité)
Champ : E-mail*. Bouton **S'inscrire**. Même service ; message de succès inline.

## Actualités (liste)
- **Filtre par catégorie** : Tous les articles / Actualités / Conseils (côté client).
- **Recherche par mot-clé** : filtre sur le titre et l'accroche.
- **Voir plus d'articles** : révèle des articles supplémentaires par pages de 4.

## Clavier / accessibilité
- Éléments interactifs réels (`<a>` / `<button>` / `<input>`) avec focus visible.
- Menu mobile : fermeture Échap, verrouillage du défilement.
- Champs et selects associés à des labels.
