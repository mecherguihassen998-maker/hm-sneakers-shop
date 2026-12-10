# Tests du paiement — HM Sneakers Shop

Tests du 10 décembre 2026. Ils ont été lancés sur `ng serve` (Angular 22.3.1) avec Playwright (Chromium, 1280 × 860).
Les captures sont dans `docs/captures/paiement-*.png`.
Les tests unitaires (Vitest, `ng test`) passent tous : 5 fichiers, 33 tests, dont `core/paiement.service.spec.ts` et `core/transitions.spec.ts`.

Légende : **OK** = conforme au cahier des charges · **Partiel** = fonctionne avec une limite connue · **KO** = ne fonctionne pas.

| # | Cas testé | Attendu | Observé | Capture | Résultat |
|---|---|---|---|---|---|
| 1 | Paiement à la livraison, panier de 297 DT | Commande « À confirmer », stock réservé, page de confirmation | Statut `A_CONFIRMER`, stock Court Daim 6 → 5, confirmation affichée en 254 ms | `paiement-01`, `paiement-02` | OK |
| 2 | Paiement à la livraison au-delà de 500 DT (738 DT) | Option désactivée, avec une explication | Bouton radio `disabled`, message affiché, carte présélectionnée | `paiement-03` | OK |
| 3 | Carte : numéro faux (Luhn), date passée (11/26), CVV à 2 chiffres | Trois messages précis, aucun envoi | « Ce numéro de carte n’est pas valide… », « Cette carte est expirée. », « Le cryptogramme contient 3 chiffres. » | `paiement-04` | OK |
| 4 | Carte de test refusée `4000 0000 0000 0002` | État « vérification », puis refus clair avec « Réessayer » | Spinner 1,8 s, puis « Paiement refusé ». Statut `REFUSEE` | `paiement-05`, `paiement-06` | OK |
| 5 | Nouvel essai avec `4242 4242 4242 4242` | Commande « Payée » | Historique `PANIER → VALIDEE → REFUSEE → VALIDEE → PAYEE` | `paiement-08`, `paiement-09` | OK |
| 6 | Double clic sur « Payer » (2 clics dans la même milliseconde) | Un seul paiement | 2 tentatives au total (le refus + un seul paiement accepté). Le test unitaire vérifie que les deux clics reçoivent la même promesse | `paiement-07` | OK |
| 7 | Numéro de carte jamais stocké | Seulement le résultat et les 4 derniers chiffres | Recherche dans tout le `localStorage` : aucun numéro complet. Tentatives : `0002`, `4242` | — | OK |
| 8 | Compte à rebours de 15 min | Minuteur visible, alerte sous 2 min | À 2:04, affichage normal. À 1:30, texte rouge « Plus que 1:30 pour finaliser le paiement » | `paiement-10` | OK |
| 9 | Session expirée | Commande « Expirée », stock libéré | Ripstop 09 : stock 2 → 0 (réservé) → 2 (libéré). Statut `EXPIREE`, page « Session expirée. » | `paiement-11` | OK |
| 10 | Annulation depuis « Mes commandes » | Confirmation demandée, puis stock libéré | Demande « Oui, annuler / Garder la commande ». Statut `ANNULEE`. Mention du remboursement quand la commande était payée | `paiement-12`, `paiement-13` | OK |
| 11 | Accès direct à `/commande` avec un panier vide | Retour au panier avec un message | Redirection vers `/panier` | `paiement-14` | OK |
| 12 | Retour sur la passerelle d’une commande déjà payée | Pas de second paiement possible | Redirection vers `/confirmation/:id` | — | OK |
| 13 | Passerelle avec un identifiant inconnu | Pas d’écran cassé | Redirection vers `/panier` avec un message | — | OK |
| 14 | Confirmation réelle par la banque | Le serveur de la passerelle confirme le paiement | Impossible sans serveur : la page décide elle-même. Voir la limite ci-dessous | — | Partiel |

## Défaut trouvé et corrigé pendant les tests

Au tout premier chargement, le clic sur « Confirmer la commande » vidait le panier avant que la page de confirmation n’arrive.
Pendant ce temps, le récapitulatif affichait 0,000 DT.
La cause : la page de confirmation est chargée à la demande, et ce morceau de code n’était pas encore téléchargé.
Correction : `withPreloading(PreloadAllModules)` dans `app.config.ts`. Les pages sont préchargées une fois l’accueil affiché.
Mesure après la correction : confirmation affichée en 254 ms.

Deuxième défaut : sur la passerelle, les champs « Date d’expiration » et « CVV » dépassaient de 37 px à droite de la carte.
Les deux colonnes `1fr 1fr` s’élargissaient pour la largeur minimale des champs.
Correction : `repeat(2, minmax(0, 1fr))`. Plus aucun débordement, ni à 1280 px ni à 390 px.

## Revue d’ergonomie (heuristiques de Nielsen, méthode CRO)

- **Visibilité de l’état** : étapes 1 à 4, état « vérification », compte à rebours, statut affiché à chaque étape. Conforme.
- **Prévention des erreurs** : paiement à la livraison désactivé avec une raison plutôt que caché ; bouton verrouillé pendant le paiement ; les cartes de test restent affichées sur la passerelle.
- **Récupération après erreur** : chaque message dit quoi corriger ; « Réessayer » après un refus ; « Reprendre le paiement » depuis « Mes commandes ».
- **Contrôle** : annulation avec confirmation, lien « Modifier l’adresse », lien d’annulation sur la passerelle.
- **Objections levées là où elles apparaissent** : le prix total reste visible jusqu’à la fin ; la jauge « livraison offerte » ; la phrase sur la sécurité de la carte apparaît sous le formulaire, pas dans une FAQ.

## Limite assumée

Tout se passe dans le navigateur.
Une vraie boutique ne marquerait jamais une commande « Payée » sur la parole de la page.
Elle attendrait la confirmation signée du serveur de la passerelle (un *webhook*) et vérifierait le montant côté serveur.
De même, le stock et l’idempotence seraient garantis par une base de données, pas par le `localStorage` d’un seul navigateur.
