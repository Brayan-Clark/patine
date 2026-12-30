# 🧭 Patine : où on en est et la suite

*Mis à jour le 19 décembre 2026.*

## ✅ Déjà fait

| Étape | État |
|---|---|
| Site construit (14 fiches, 10 guides, quiz, carnet, bons plans, simulateur) | ✅ |
| Code sur GitHub : `github.com/Brayan-Clark/patine` | ✅ |
| Mise en ligne : **https://patine.clarco.workers.dev** (Cloudflare, gratuit) | ✅ |
| Mise en production volontaire uniquement (`npm run release`) | ✅ |
| Google Search Console : propriété validée + `sitemap.xml` envoyé | ✅ |
| Compte Awin créé et actif : **éditeur n° 3191991** (Madagascar, aucun dépôt demandé) | ✅ |
| N° éditeur Awin enregistré dans le site | ✅ (publié au prochain `npm run release`) |
| Logo de marque pour les profils (`marque/logo-patine-300.png`) | ✅ |
| **8 candidatures envoyées** (via Claude in Chrome) | ⏳ En attente de réponse |
| Profil Awin complété (description longue, site, contact) | ✅ |
| **Robot allumé** (`PATINE_LIVE=true`, secret `AWIN_FEED_LIST_URL`) : toutes les 6 h, veille sur 31 catalogues FR | ✅ |
| 3 nouveaux guides (cocotte, smartphone reconditionné, randonnée) : 13 guides en tout | ✅ |
| **Pinterest** : compte Business `pinterest.com/patine_objets`, site revendiqué, 5 tableaux, **5 épingles publiées + 22 programmées** (2 par jour, du 19 au 29/12, à 14:00 et 22:00, heure de Madagascar) | ✅ |

---

## ⏭️ À faire ensuite, dans l'ordre

### 1. Finir le profil Awin (10 min) — *toi*
Dans Awin → **Account → Overview** :
- [ ] **Links** (crayon ✏️) : Website = `https://patine.clarco.workers.dev`
- [ ] **Description** : remplacer la version courte par la version longue (voir plus bas). **Ne pas utiliser** « Generate AI Description ».
- [ ] **Advertisers** (crayon ✏️) : Maison & Jardin, Produits écologiques, Bricolage, Équipements sportifs, Accessoires de mode, Fournitures de bureau, Électronique, Grands magasins, Cadeaux
- [ ] **Account Contacts** : Clarco Raherinandrasana + e-mail
- [ ] *(Recommandé)* Activer la **double authentification**, au plus tard avant de remplir les infos de paiement

### 2. Brancher Claude sur Awin (MCP), ou faire sans — *ensemble*
Le serveur `awin` est bien ajouté à Claude Code, mais la connexion a échoué deux fois : Awin affiche « you can't access this page ».
- [ ] Vérifier dans Awin → **Account → Overview** que **« Connect to AI tools »** est sur **On**.
- [ ] Réessayer : dans Claude Code, `/mcp` → **awin** → **Authenticate**, en étant **déconnecté d'Awin** dans le navigateur avant de cliquer (ou en navigation privée).
- [ ] Si ça échoue encore : écrire au **support Awin** (Support → Contact) avec une capture de l'erreur. Le compte est tout neuf (badge « new »), l'accès MCP n'est peut-être pas encore ouvert.
- **Plan B, qui marche sans MCP :** on cherche les marchands ensemble par captures d'écran (Advertisers → Join Programmes).

### 3. Candidatures envoyées le 18/12 — *attendre les réponses*

| Marchand | ID Awin (`awinMid`) | Notes |
|---|---|---|
| Zwilling FR (Staub) | 13212 | 8 %, cookie 60 j, commission plus élevée possible pour les éditeurs de contenu |
| Peugeot Saveurs | 25594 | ❌ **Refusé le 28/12** : « ne travaille pas avec ce type d'éditeurs » (définitif) |
| Knivesandtools FR | 116303 | 6 354 produits (Opinel, Victorinox, Leatherman) |
| Darty FR | 7735 | ❌ **Refusé le 21/12** : pas assez de trafic visible sur SimilarWeb. Repostuler avec un domaine propre + trafic (≈ mars 2027) |
| Fnac FR | 12665 | ❌ **Refusé le 21/12** (même motif probable). Repostuler avec Darty |
| Back Market FR | 25197 | 3 à 7 %, paiements accélérés. **Contenus à faire valider avant diffusion** |
| Hardloop FR | 23831 | 5 à 7 % pour le contenu. **Flux produits sur demande** après validation |
| Trek Expert FR | 62027 | ✅ **Accepté le 28/12**. Le robot le lit déjà (marchand rejoint) |

- [ ] Surveiller les e-mails Awin : acceptations et refus.
- [ ] À chaque acceptation : Claude ajoute le marchand (`awinMid`) au catalogue, puis `npm run release`.
- [ ] Back Market : envoyer les pages concernées pour validation **avant** d'y placer ses liens (Darty : refusé, voir plus haut).
- [ ] Hardloop : demander le flux produits une fois accepté.
- [ ] Plus tard : AfB FR, KitchenAid FR (et repostuler chez les refus quand le site aura du trafic).

### 3 bis. (Ancien) Postuler chez les marchands
- [ ] Chercher dans **Advertisers → Join Programmes**, filtre **France**, les marques et boutiques de nos objets : cuisine / art de la table, coutellerie, outdoor / randonnée, high-tech / téléphonie, papeterie, grands magasins.
- [ ] Pour chaque marchand pertinent : vérifier la commission, la durée du cookie, l'existence d'un **flux produits**, et les sources de trafic autorisées (contenu / SEO).
- [ ] Postuler avec un message personnalisé (Claude le rédige).
- ⚠️ **Ne pas** cliquer « Join » sur les programmes hors sujet (lingerie, parfums, voyages, compléments…).
- [ ] Une fois accepté : noter l'**ID annonceur** (`awinMid`) → Claude l'ajoute au catalogue → `npm run release`.

### 4. Allumer le robot des prix — *ensemble, 5 min*
- [ ] Awin → **Toolbox → Create-a-Feed** → copier l'adresse **« Feed List Download »** (en haut de page).
- [ ] GitHub → Settings → Secrets → **`AWIN_FEED_LIST_URL`** (coller via le site GitHub, pas en ligne de commande).
- [ ] GitHub → Variables → **`PATINE_LIVE` = `true`**.
- [ ] Actions → **Production → Run workflow**. Résultat : vraies photos, vrais prix, bons plans et historique, mis à jour toutes les 6 h.

### 5. Faire venir des visiteurs (en continu)
- [ ] **1 guide par semaine** (Claude peut rédiger, toi tu relis et tu ajoutes ton avis personnel).
- [x] Pinterest lancé. **Après le 29/12** : 3 à 5 nouvelles épingles par semaine (images verticales via `npm run pins`, dans `marque/pins/`). Idéalement, ajouter de vraies photos d'objets.
- [ ] Regarder **Search Console → Performances** chaque semaine pour choisir les prochains sujets.
- [ ] *(Plus tard)* Nom de domaine (~10 €/an) quand le site commence à avoir des visites.

### 6. Recevoir l'argent (quand les premières ventes sont validées)
- [ ] Awin → **Account → Payment Details** : résidence Madagascar, entrepreneur individuel, seuil **50 € ou 100 €**.
- [ ] Créer **Payoneer depuis Awin** (pas avant d'avoir des commissions validées, à cause des frais annuels d'environ 30 $).
- [ ] Ouvrir un compte bancaire malgache (BOA, BNI, BFV-SG, MCB…) pour retirer en ariary.
- [ ] Se renseigner au centre fiscal (NIF, impôt synthétique) quand les revenus deviennent réguliers.

### 7. Plus tard
- Amazon Partenaires : seulement quand le site aura des centaines de visites par jour (3 ventes en 180 jours, et pas de virement vers Madagascar).
- Effinity / Kwanko : d'autres réseaux français (paiement Payoneer hors UE).

---

## 📝 Description longue pour le profil Awin

> **Patine — les objets qui vieillissent bien.** Patine est un site éditorial francophone qui recommande des objets conçus pour durer : ustensiles de cuisine en fonte et en acier, couteaux et outils de poche, textile et bagagerie robustes, articles de bureau, électronique réparable.
>
> Chaque produit est noté selon une méthode publique, l'**Indice Patine** (matériaux, réparabilité, garantie, intemporalité, valeur d'usage), et comparé selon son **coût par année d'usage**. Nos guides d'achat et d'entretien attirent un public qualifié, prêt à acheter de la qualité plutôt que le premier prix.
>
> Le site affiche un comparatif de prix mis à jour automatiquement à partir des flux produits, et une page « Bons plans » limitée aux vraies baisses de prix. Les liens partenaires sont clairement signalés, sans publicité ni cookies.
>
> **Ce que nous apportons aux marques** : des fiches produits détaillées et durables (pas des promos éphémères), des visites issues du référencement naturel, et une audience française sensible à la qualité et à la durabilité.

---

## 🔁 Pour reprendre avec Claude

Ouvre Claude Code dans `~/Bureau/Workspace` et dis par exemple :
> « On reprend Patine, étape 2 du fichier PROCHAINES-ETAPES.md »

Commandes utiles :
```bash
npm run dev       # voir le site en local (http://localhost:4173)
npm run check     # vérifier le site
npm run release   # 🚀 mettre en ligne
```
