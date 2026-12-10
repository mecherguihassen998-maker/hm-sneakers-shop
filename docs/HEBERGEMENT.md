# Hébergement (mise en ligne)

**Site en ligne :** https://hm-sneakers-shop.onrender.com (adresse à confirmer après le premier déploiement : Render ajoute un suffixe si le nom est déjà pris).
**Niveau :** Render gratuit, **site statique**. Il n’y a ni serveur applicatif ni base de données : le catalogue est dans le code, le panier et les commandes sont dans le `localStorage` du navigateur de chaque visiteur.

## Étapes de mise en ligne

| # | Étape | Comment | Fait |
|---|---|---|---|
| E1 | Code sur un dépôt **privé** | GitHub `hm-sneakers-shop`, branche `main` | ⏳ |
| E2 | Aucun secret ni fichier lourd dans git | Pas de `.env` (aucun secret n’existe) ; photos sources (157 Mo), `node_modules`, `dist` ignorés | ✅ |
| E3 | Description du service | `render.yaml` (Blueprint) : `runtime: static`, `npm ci && npm run build`, publication de `dist/hm-sneakers-shop/browser` | ✅ |
| E4 | Routes de l’application | Règle de réécriture `/*` → `/index.html` : `/produit/atelier-mid` ou `/mes-commandes` ouverts directement ne donnent pas de 404 | ✅ |
| E5 | En-têtes de sécurité | `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` | ✅ |
| E6 | Cache | JS et CSS ont une empreinte dans leur nom : cache d’un an, `immutable` | ✅ |
| E7 | Premier déploiement | Render → New → Blueprint → dépôt `hm-sneakers-shop` | ⏳ |
| E8 | HTTPS | Certificat automatique de Render | ⏳ |

## Tests en ligne (à jouer après le déploiement)

| # | Test | Résultat attendu | Résultat |
|---|---|---|---|
| H1 | Le site répond en HTTPS | Accueil 200, cadenas | |
| H2 | Lien direct vers une page | `/produit/atelier-mid` ouvert dans un nouvel onglet affiche la fiche, pas une 404 | |
| H3 | Page inconnue | `/nimporte-quoi` affiche la page « introuvable » du site | |
| H4 | En-têtes de sécurité | `X-Frame-Options: DENY`, `nosniff` présents | |
| H5 | Paiement à la livraison | Commande « À confirmer », stock diminué | |
| H6 | Carte refusée puis acceptée | 4000 0000 0000 0002 refusée, réessayer avec 4242 4242 4242 4242 : « Payée » | |
| H7 | Commandes gardées | Recharger la page : la commande est toujours dans « Mes commandes » | |

## Limite à dire à l’oral

Le site statique suffit parce que tout le parcours est simulé dans le navigateur. Deux visiteurs ne partagent ni le stock ni les commandes. Une vraie boutique ajouterait un serveur (comme le projet Darna : Django, base PostgreSQL, confirmation de paiement signée par la passerelle).

## Plan B pour le jour de l’oral

Le plan gratuit de Render endort les services web, mais **pas les sites statiques** : la page répond tout de suite. Si internet manque, `npm start` lance la même boutique en local sur http://localhost:4200.
