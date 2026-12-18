# Patine — les objets qui vieillissent bien

Site d'affiliation **statique, ultra-léger et sans cookie**, hébergé gratuitement (Cloudflare Pages), avec un robot qui met à jour prix, photos et bons plans.

📘 **Pour lancer le site et toucher vos premiers gains : [`GUIDE-LANCEMENT.md`](GUIDE-LANCEMENT.md)**

**Le concept :** Patine ne fait pas de « top 10 des promos ». Le site recommande les objets conçus pour durer des décennies et les note avec deux outils qui lui sont propres :

- **l'Indice Patine** : 5 critères notés sur 10 (matériaux, réparabilité, garantie, intemporalité, valeur d'usage) ;
- **le coût par année d'usage** : prix ÷ durée de service, avec un simulateur interactif face à l'alternative bas de gamme.

L'identité visuelle va du **cuivre** (l'objet neuf) au **vert-de-gris** (l'objet patiné), sur fond de papier ancien, avec des fiches façon étiquettes de musée et des illustrations gravées en SVG faites maison. Il n'y a aucune image tierce, donc aucun problème de droits.

---

## Démarrer

Seul Node.js 20 ou plus est nécessaire. Il n'y a **aucune dépendance** à installer.

```bash
npm run dev      # construit le site puis le sert sur http://localhost:4173
npm run check    # construit et vérifie (liens, JSON-LD, titres)
npm run og       # images de partage manquantes (Chrome requis), --force pour tout refaire
npm run live     # relève les données réelles en local (clés en variables d'environnement)
npm run release  # 🚀 MISE EN PRODUCTION (vérifie, puis publie la branche production)
```

## Arborescence

| Fichier | Rôle |
|---|---|
| `site.config.js` | **Le fichier à modifier** : identifiants d'affiliation, URL, mentions légales |
| `content/catalogue.js` | Rayons et objets (prix, durée, notes, liens marchands) |
| `content/guides/*.md` | Articles (Markdown + `::objet slug` pour insérer une fiche) |
| `src/build.js` | Générateur : pages, SEO, sitemap, RSS, JSON-LD |
| `src/illustrations.js` | Illustrations gravées (SVG) |
| `assets/styles.css` · `assets/app.js` | Design et interactions (carnet, filtres, recherche, simulateur) |

---

## Gagner de l'argent : brancher l'affiliation

### 1. Amazon Partenaires, le plus simple pour commencer

1. Publiez d'abord le site (voir plus bas). **Amazon refuse les sites vides** : le contenu actuel (14 fiches et 10 guides) est une bonne base, et l'idéal est d'ajouter quelques guides avant de candidater.
2. Inscrivez-vous sur **https://partenaires.amazon.fr** (gratuit) et déclarez l'URL de votre site.
3. Récupérez votre **identifiant de suivi** (par exemple `patine-21`) et collez-le dans `site.config.js` :
   ```js
   affiliates: { amazonTag: 'patine-21', ... }
   ```
4. ⚠️ Vous devez réaliser **3 ventes dans les 180 jours**, sinon le compte est clôturé (vous pourrez refaire une demande). **N'achetez jamais via vos propres liens** : c'est interdit et ces achats ne comptent pas.
5. Pour de meilleurs liens, remplacez `query: '…'` par `asin: 'B00…'` dans `content/catalogue.js`. L'ASIN se trouve sur la page du produit Amazon.

> Commissions Amazon.fr : de 1 à 10 % selon la catégorie (3 % pour la plupart). Le cookie dure 24 h. Le paiement se fait par virement à partir de 25 €.

**Règles Amazon déjà respectées par le site :** la mention « En tant que Partenaire Amazon… » figure en pied de page, les liens sont signalés, et aucun prix Amazon n'est affiché. Amazon interdit d'afficher ses prix sans passer par son API : le site montre donc des *budgets indicatifs du marché*, sans les attribuer à Amazon.

### 2. Awin, pour les commissions plus élevées

Awin est le plus gros réseau d'affiliation en France (plus de 30 000 marques, commissions souvent comprises entre 5 et 30 %).

1. Inscrivez-vous comme éditeur sur **https://www.awin.com/fr**. Un dépôt de 5 € est demandé ; il vous est remboursé avec votre premier paiement.
2. Collez votre **Publisher ID** dans `affiliates.awinPublisherId`.
3. Postulez aux programmes des marchands qui vous intéressent (Fnac, Darty, marques…). Une fois accepté, notez leur **ID annonceur** (`awinMid`) dans `merchants` ou directement sur une offre :
   ```js
   offers: [
     { merchant: 'amazon', asin: 'B000…' },
     { merchant: 'fnac', url: 'https://www.fnac.com/…' },               // utilise merchants.fnac.awinMid
     { merchant: 'marque', url: 'https://www.opinel.com/', awinMid: '12345' },
   ]
   ```
   Le site transforme automatiquement ces liens en liens Awin traqués.

### 3. Les autres réseaux

**Effinity** (ex-Effiliation) et **Kwanko** sont des réseaux français. Collez simplement le lien traqué qu'ils vous donnent :
```js
{ merchant: 'marque', label: 'Boutique Opinel', url: 'https://www.opinel.com/', affiliateUrl: 'https://track.effiliation.com/…' }
```

**Conseil :** commencez avec Amazon et Awin. Ensuite, comparez les programmes à l'**EPC** (gain moyen par clic) affiché dans chaque réseau.

---

## 🤖 Données réelles et robot automatique

Une fois le site lancé et la variable `PATINE_LIVE=true` posée, GitHub Actions (gratuit) lance `scripts/fetch-live.js` **toutes les 6 heures**, puis reconstruit et republie le site. Personne n'a à intervenir. Les données vont sur la branche `data`, jamais dans votre code.

**Branches :** `main` = développement (chaque push est seulement vérifié), `production` = en ligne (mise à jour par `npm run release`), `data` = données du robot.

| Ce que fait le robot | Automatique ? |
|---|---|
| Photos réelles, prix exacts, stock, prix barrés, avis clients des marchands | ✅ 100 % |
| Comparatif « Où l'acheter » (meilleur prix en premier) | ✅ 100 % |
| Historique des prix et conseil « Prix au plus bas / Patientez » | ✅ 100 % |
| Page **Bons plans** (baisse réelle d'au moins 10 % sous le prix barré ou la médiane sur 90 jours) | ✅ 100 % |
| **Nouveaux produits** des marques surveillées → ticket GitHub « Nouveaux candidats » | 🟡 Vous validez |

Les nouveaux produits passent par une validation, et c'est voulu. Google sanctionne les sites d'affiliation remplis automatiquement (sa politique *scaled content abuse*). Votre tri, vos notes et votre texte font la valeur du site. Le robot trouve, vous choisissez.

Si aucune source n'est branchée, ou si une source tombe en panne, le site affiche les illustrations gravées et les budgets indicatifs. Le robot ne casse jamais le site : en cas d'erreur, il garde les données précédentes.

### Brancher les sources (Settings → Secrets and variables → Actions → *New repository secret*)

| Secret | Où le trouver | Disponible quand |
|---|---|---|
| `AWIN_FEED_LIST_URL` | Awin → Toolbox → **Create-a-Feed** → l'adresse complète du cadre **« Feed List Download »** en haut de page (elle contient une clé : à garder secrète). | Dès que vous êtes accepté chez un marchand (certains ouvrent leur catalogue avant) |
| `AMAZON_CREDENTIAL_ID` / `AMAZON_CREDENTIAL_SECRET` | Associates Central → Tools → **Creators API** | ⚠️ Il faut **10 ventes sur les 30 derniers jours** |
| `AMAZON_PARTNER_TAG` | Votre identifiant de suivi (`xxx-21`) | Dès l'inscription |

Pour Amazon, ajoutez ensuite l'**ASIN** de chaque produit dans `content/catalogue.js` (`{ merchant: 'amazon', asin: 'B0…' }`).

**Ordre conseillé :** démarrez avec Awin, qui alimente photos, prix et soldes. Amazon viendra ensuite, quand vous aurez du trafic.

### Comment les produits sont retrouvés dans les catalogues

Chaque fiche a une règle `match` (des mots sans accents) :
```js
match: { all: ['opinel'], any: ['n°8', 'n8'], none: ['etui', 'lot'] },
```
Les prix hors de la fourchette 0,4× à 2,5× du budget sont ignorés, ce qui évite de confondre la fiche avec un accessoire ou un lot. La liste des marques surveillées se règle dans `site.config.js → live`.

### Règles respectées
- **Amazon :** les prix sont horodatés et accompagnés de la mention légale. Ils ne sont pas affichés s'ils datent de plus de 24 h. Les photos sont chargées depuis les URL fournies par l'API, et les données Amazon ne sont **jamais versionnées** (`live-amazon.json` est ignoré par git). L'API Amazon ne fournit **pas** les avis clients, et récupérer ces avis autrement est interdit.
- **Awin :** les liens sont déjà traqués (`aw_deep_link`). Les téléchargements sont décalés dans le temps, comme Awin le demande.
- Au-delà de 7 jours sans mise à jour, les prix Awin ne sont plus affichés.

> ℹ️ GitHub met en pause les tâches planifiées d'un dépôt sans activité depuis 60 jours. Les commits du robot et vos ajouts de contenu suffisent normalement à l'éviter. Si besoin, relancez le robot depuis l'onglet Actions → *Production* → *Run workflow*.

### Tester en local
```bash
AWIN_FEED_LIST_URL='https://ui.awin.com/productdata-darwin-download/…' node scripts/fetch-live.js   # remplit data/
npm run dev
```

---

## Publier gratuitement

👉 **Suivez [`GUIDE-LANCEMENT.md`](GUIDE-LANCEMENT.md)**, qui va de zéro jusqu'au premier paiement, avec les détails pour Madagascar.

En résumé : le code est sur GitHub (le robot y tourne gratuitement) et le site est publié sur **Cloudflare Pages**, gratuit et qui **autorise l'usage commercial**. GitHub Pages, lui, interdit les sites principalement commerciaux. Il reste disponible en secours : si la variable `CLOUDFLARE_PROJECT` n'est pas définie, le workflow publie sur GitHub Pages.

## Après la mise en ligne

1. **Google Search Console** : ajoutez le site, puis soumettez `sitemap.xml`.
2. **Audience sans cookie** : créez un compte gratuit sur https://www.goatcounter.com et mettez le code dans `goatcounter`. Aucun bandeau RGPD n'est nécessaire.
3. **Mentions légales** : complétez le bloc `editor` dans `site.config.js`. C'est une obligation légale en France.

## Ajouter du contenu (c'est ce qui fait venir Google)

**Un objet :** copiez un bloc dans `content/catalogue.js`. Le champ `kind` choisit l'illustration parmi `skillet`, `pan`, `dutchoven`, `moka`, `mill`, `glass`, `knife`, `multitool`, `swiss`, `sock`, `backpack`, `pen`, `watch` et `phone`.

**Un guide :** créez `content/guides/mon-guide.md` :
```markdown
---
title: Mon titre
description: 150 caractères maximum pour Google.
date: 2026-12-20
kind: knife
---
Texte… **gras**, *italique*, [lien](/methode/)

## Un intertitre (alimente le sommaire)

::objet couteau-opinel-n8
```

**Idées de guides qui se positionnent bien :** « Comment culotter une poêle en fonte », « Meilleur couteau de poche français », « Smartphone réparable : lequel choisir », « Cadeau durable à moins de 30 € ». Visez un guide par semaine : la régularité compte plus que le volume.

## Ce qui est déjà en place

- **SEO :** une balise title et une description par page, canonical, Open Graph et Twitter Card, JSON-LD (`Organization`, `WebSite`, `Product` + `Review`, `Article`, `BreadcrumbList`, `ItemList`), sitemap, RSS, fil d'Ariane, un seul H1 par page, contenu entièrement pré-rendu.
- **Performance :** environ 18 Ko compressés pour l'accueil (HTML, CSS et JS), polices système, aucune image bitmap dans les pages, JS chargé en `defer`.
- **UX :** recherche instantanée (touche `/`), filtres et tris, **carnet** pour garder, comparer et partager des objets, simulateur de coût interactif, barre d'achat collante sur mobile, thème clair/sombre, animations respectant `prefers-reduced-motion`.
- **Accessibilité :** contrastes vérifiés, couleurs du graphique validées pour le daltonisme, tableau de données alternatif, navigation au clavier, lien d'évitement.
- **Légal :** mention d'affiliation à côté de chaque bouton d'achat, page Transparence, mentions légales et confidentialité. Liens marqués `rel="sponsored"`.
