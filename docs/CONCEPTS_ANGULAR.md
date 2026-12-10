# Concepts Angular utilisés — et où les trouver

Angular 22.3, composants autonomes (*standalone*), TypeScript strict, SCSS.
Tous les chemins partent de `src/app/`.

## Structure

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| Composants autonomes | Aucun `NgModule` : chaque composant déclare ses `imports` | tous les `*.component.ts` et `*.page.ts` |
| `bootstrapApplication` + `ApplicationConfig` | Démarrage et configuration globale (routeur, langue) | `../main.ts`, `app.config.ts` |
| `ChangeDetectionStrategy.OnPush` | Le composant ne se redessine que si un signal ou une entrée change | toutes les pages, par ex. `pages/paiement/paiement.page.ts` |
| `LOCALE_ID` + `registerLocaleData` | Dates et nombres au format français | `app.config.ts` |

## Signaux (état réactif)

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| `signal()` | Contenu du panier, stock, commandes, adresse | `core/panier.service.ts`, `core/produit.service.ts`, `core/commande.service.ts` |
| `computed()` | Sous-total, frais de livraison, total, « plus que X DT pour la livraison offerte » | `core/panier.service.ts` |
| `computed()` | « Paiement à la livraison possible ? » (plafond 500 DT) | `core/commande.service.ts` |
| `effect()` | Sauvegarde automatique dans le `localStorage` à chaque changement | `core/panier.service.ts`, `core/produit.service.ts`, `core/commande.service.ts` |
| `effect()` | Ouvre et ferme le `<dialog>` du tiroir panier | `layout/tiroir-panier.component.ts` |
| `linkedSignal()` | Filtre et tri du catalogue : valeur venue de l’URL, mais modifiable par l’utilisateur | `pages/catalogue/catalogue.page.ts` |
| `toSignal()` | Transforme un flux RxJS en signal : l’URL courante, le compte à rebours | `app.ts`, `pages/passerelle/passerelle.page.ts` |
| `viewChild()` | Accès à l’élément `<dialog>` | `layout/tiroir-panier.component.ts` |

## Composants et communication

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| `input()` / `input.required()` | Le produit affiché par une carte | `shared/components/carte-produit.component.ts` |
| `output()` | « Ajouter au panier » remonte au parent ; changement de quantité | `shared/components/carte-produit.component.ts`, `shared/components/selecteur-quantite.component.ts` |
| Projection de contenu `<ng-content>` | Le récapitulatif reçoit le bouton propre à chaque page | `shared/components/recap-panier.component.ts` |
| Pipe personnalisé | `24500` → `24,500 DT` (prix stockés en millimes) | `shared/pipes/tnd.pipe.ts` |
| Contrôle de flux `@if` / `@for` | Listes de produits, états vides, états du paiement | `pages/catalogue/catalogue.page.html`, `pages/passerelle/passerelle.page.html` |
| Liaison de style et de classe | `[class.minuteur--urgent]`, positions des repères en `%` | `pages/passerelle/passerelle.page.html`, `shared/components/fiche-reperes.component.html` |

## Services et injection de dépendances

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| `@Injectable({ providedIn: 'root' })` + `inject()` | Un seul panier, un seul stock pour toute l’application | `core/*.service.ts` |
| `InjectionToken` | L’horloge (`HORLOGE`) et la durée de vérification : remplacées dans les tests | `core/horloge.ts`, `core/paiement.service.ts` |
| Table de transitions dans un seul service | Les changements de statut autorisés d’une commande, au même endroit | `core/transitions.ts`, `core/commande.service.ts` |
| Service `Title` | Le titre de l’onglet devient le nom du produit | `pages/produit/produit.page.ts` |

## Routeur

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| Routes chargées à la demande (`loadComponent`) | Chaque page est un fichier JavaScript séparé | `app.routes.ts` |
| `withPreloading(PreloadAllModules)` | Les pages sont préchargées après l’accueil (corrige un défaut trouvé en test) | `app.config.ts` |
| `withComponentInputBinding()` | Le paramètre `:id` de l’URL arrive directement comme `input()` | `app.config.ts`, `pages/produit/produit.page.ts` |
| Paramètres de requête | `?categorie=…&q=…&tri=…` : un filtre se partage par lien | `pages/catalogue/catalogue.page.ts` |
| Gardes fonctionnelles `CanActivateFn` | Panier vide → retour au panier ; pas d’adresse → formulaire ; commande déjà payée → confirmation | `core/guards/commande.guards.ts` |
| `routerLinkActive` | Lien actif souligné dans l’en-tête | `layout/entete.component.ts` |
| `withInMemoryScrolling` | Retour en haut de page, ancres `#fiche-matieres` | `app.config.ts` |
| Route `**` | Page introuvable | `app.routes.ts`, `pages/introuvable/` |

## Formulaires réactifs

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| `FormBuilder.nonNullable` + `Validators` | Adresse de livraison, messages d’erreur en français | `pages/commande/commande.page.ts` |
| Validateurs personnalisés | Numéro de carte (16 chiffres + clé de Luhn), date MM/AA non passée, CVV, téléphone tunisien | `shared/validators/carte.validators.ts` |
| Formatage pendant la saisie | Numéro groupé par 4, barre oblique automatique dans la date | `pages/passerelle/passerelle.page.ts` |

## RxJS

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| `timer` + `takeWhile` | Compte à rebours de 15 minutes, arrêté à 0 | `pages/passerelle/passerelle.page.ts` |
| `firstValueFrom(timer(…))` | Délai de « vérification » du paiement | `core/paiement.service.ts` |
| `Router.events` filtré | Masquer l’en-tête sur la passerelle | `app.ts` |

## Animations

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| `animate.enter` / `animate.leave` (natif) | Entrée et sortie des notifications | `layout/notifications.component.ts` |
| `<dialog>` + `@starting-style` | Ouverture du tiroir panier, sans bibliothèque | `layout/tiroir-panier.component.scss` |

## Tests

| Concept | Ce qu’il fait ici | Fichier |
|---|---|---|
| `TestBed` + Vitest (`ng test`) | Panier, transitions, pipe, validateurs, paiement : 33 tests | `core/*.spec.ts`, `shared/**/*.spec.ts` |
| Remplacer une dépendance dans un test | Fausse horloge pour simuler 15 minutes écoulées | `core/paiement.service.spec.ts` |
