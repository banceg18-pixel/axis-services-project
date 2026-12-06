# Animations — QuickConfort

Réalisées avec `framer-motion`. Les durées/easings sont des choix visuels,
documentés ici. Toutes les révélations sont **once** (ne rejouent pas au scroll
inverse) et respectent `prefers-reduced-motion` (état final affiché, sans transform).

| ID | Élément | Déclencheur | Propriétés | Durée / Easing | Vérification |
|---|---|---|---|---|---|
| AN-001 | Hero : eyebrow, H1, sous-texte, CTA, badge confiance | Chargement | opacity 0→1, translateY 20px→0, staggered | ~0.6s, ease-out | visuel |
| AN-002 | Image de fond du hero | Chargement | fondu / cover | — | visuel |
| AN-003 | Eyebrow + titre + corps de section | Entrée dans le viewport | opacity 0→1, translateY 24px→0 | ~0.6s ease-out | animations.spec |
| AN-004 | Compteurs de stats (15 ans / 5000+ / 22+ / 98%) | Entrée dans le viewport | comptage depuis 0 | ~1.6s ease-out | animations.spec |
| AN-005 | Cartes solutions / conseillers / actualités | Entrée dans le viewport | fade-up en cascade | ~0.5s, stagger 0.08s | visuel |
| AN-006 | Image de carte | Survol | scale 1→1.05 | ~0.5s | visuel |
| AN-007 | Boutons | Survol | libellé à deux couches + translation de la flèche | ~0.3s | visuel |
| AN-008 | Liens de nav | Survol | changement de couleur | ~0.2s | visuel |
| AN-009 | Menu mobile | Clic | overlay (opacity + translate), verrou du défilement, fermeture Échap | ~0.35s | navigation.spec |
| AN-010 | Étapes du parcours (01–04) | Entrée dans le viewport | fade-up en cascade | ~0.5s | visuel |
| AN-011 | Filtre actualités | Clic | re-rendu de la liste, fade | ≤0.3s | interactions.spec |
| AN-012 | « Voir plus d'articles » | Clic | ajout d'articles | — | interactions.spec |
| AN-013 | Simulateur — résultats | Saisie des curseurs | mise à jour en temps réel (mensualité, coûts) | instantané | simulation.spec |
| AN-014 | Demande de financement — étapes | Clic Continuer / Précédent | changement d'étape + indicateur de progression | instantané | simulation.spec |

## Notes
- Le header **n'est pas sticky** — il défile avec la page.
- Boutons à **coins droits** avec survol « double couche » (le libellé glisse).
- Témoignages en **grille statique** (pas de carrousel).
- `prefers-reduced-motion` : transforms et compteurs désactivés, état final affiché.
