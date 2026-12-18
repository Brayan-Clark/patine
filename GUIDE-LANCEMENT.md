# 🚀 Guide de lancement de Patine, de zéro au premier gain

*Écrit pour un éditeur basé à **Madagascar**, sans compte bancaire au départ. Recherches faites en décembre 2026 : vérifiez toujours les conditions au moment de l'inscription, elles changent.*

---

## Le tableau d'ensemble

```
 Site en ligne ─► Google indexe ─► Visiteurs ─► Clic sur un lien partenaire
      │                                                │
      │                                   Achat chez le marchand (Fnac, marque…)
      ▼                                                │
 Inscription Awin ─► Acceptation par les marchands     ▼
                                    Commission « en attente » (30 à 90 jours)
                                                       │
                                           Commission « validée »
                                                       │
                                 Seuil atteint (20 €) ─► paiement le 1er ou le 15
                                                       │
                                     Payoneer ─► banque malgache en ariary
```

**Soyons honnêtes sur les délais :** un nouveau site met en général **3 à 6 mois** à recevoir du trafic Google régulier. Les premiers mois rapportent peu ou rien. Ce qui fait la différence, c'est la **régularité** (un guide par semaine) et la **patience**.

---

## ✅ Ce qui a été vérifié pour Madagascar

| Question | Réponse | Source |
|---|---|---|
| Awin accepte-t-il les éditeurs résidant à Madagascar ? | **Oui.** « MG » figure dans la liste officielle des 218 résidences fiscales acceptées | API d'inscription Awin (`ui.awin.com/publisher-registration/tax-residencies`), consultée directement |
| Comment Awin paie-t-il à Madagascar ? | Pas de paiement national pour MG, donc **Payoneer** (compte créé *depuis* Awin) ou **virement international** (SWIFT) en USD ou EUR | Aide Awin et guides éditeurs |
| Seuil de paiement Awin | **20 €** (ou 20 $). Paiement le 1er et le 15 du mois | Aide Awin |
| Frais d'inscription Awin | Dépôt d'**1 € (parfois annoncé 5 €)** par carte, **remboursé** avec le premier paiement. **Gratuit avec un code d'invitation** d'un marchand | Awin |
| Amazon.fr peut-il payer à Madagascar ? | **Pas par virement.** Le virement n'est possible que vers 52 pays (zone euro, Royaume-Uni, États-Unis…). Sinon : chèque-cadeau Amazon (inutilisable pour vous) ou chèque papier | Aide Amazon Partenaires |
| Effinity (réseau français) ? | Paie les éditeurs hors Union européenne **via Payoneer** | CGV Effinity |
| Payoneer à Madagascar ? | Disponible. Retrait vers une **banque malgache en ariary** (environ 2 % de frais, 2 à 5 jours, minimum autour de 50 $) | Guides 2026 (à confirmer dans votre compte) |

**Conclusion :** commencez par **Awin, payé via Payoneer**. Amazon viendra plus tard, quand vous aurez une solution pour recevoir des virements en euros (voir étape 9).

---

## Étape 0 : Ce qu'il vous faut (et comment faire sans banque)

| Besoin | Pourquoi | Sans compte bancaire |
|---|---|---|
| **E-mail** dédié au projet | Toutes les inscriptions | Gmail, gratuit |
| **Pièce d'identité** (CIN ou passeport) | Vérification Awin et Payoneer | — |
| **Justificatif d'adresse** (souvent demandé par Payoneer) | Vérification | Certificat de résidence de la commune, facture JIRAMA… |
| **Carte bancaire** pour le dépôt Awin (1 à 5 €) | Vérification d'identité | ➊ Demandez un **code d'invitation** à un marchand Awin, qui vous dispense du dépôt. ➋ Certains opérateurs de mobile money proposent une **carte virtuelle** (à vérifier auprès de MVola, Orange Money, Airtel Money). ➌ À défaut, une carte à **votre nom** reste le plus sûr pour la vérification |
| **Compte bancaire malgache** | Retirer l'argent de Payoneer en ariary | **Pas nécessaire pour commencer.** Les gains s'accumulent sur Payoneer en attendant. Ouvrez un compte avant le premier retrait (BOA, BNI, BFV-SG, MCB… : renseignez-vous sur les comptes en devises et les frais de réception) |

> ⚠️ **Méfiez-vous des « échangeurs » Payoneer → MVola** proposés sur les réseaux sociaux : 5 à 10 % de commission et un risque réel d'arnaque. Passez par votre banque.

---

## Étape 1 : Personnaliser le site (1 heure)

Ouvrez `site.config.js` et remplissez :

1. ✅ `editor` et `about` sont déjà remplis à partir de votre portfolio. **Il reste à compléter l'adresse postale** (rue ou quartier) dans `editor.address`, et à ajouter votre **NIF** ou **STAT** dans `registration` si vous en avez un.
2. Relisez la page **Qui sommes-nous** et ajustez-la si une phrase ne vous ressemble pas.
3. `contactFormAction` : créez un formulaire gratuit sur [formspree.io](https://formspree.io) ou [web3forms.com](https://web3forms.com) et collez l'URL d'envoi.

Puis vérifiez en local :
```bash
npm run dev        # http://localhost:4173
```

---

## Comment fonctionnent les branches (à lire une fois)

| Branche | Rôle | Que se passe-t-il quand on pousse ? |
|---|---|---|
| `main` | **Développement** : vous travaillez ici | Une **vérification** seulement (le site se construit, aucun lien cassé). **Rien n'est publié.** |
| `production` | **Ce qui est en ligne** | Le site est **publié**. On n'y touche jamais à la main : c'est `npm run release` qui la met à jour. |
| `data` | Prix et historique relevés par le robot | Gérée par le robot uniquement. |

```bash
# Travailler, autant de fois que vous voulez (rien ne part en ligne)
git add -A && git commit -m "Nouveau guide : …" && git push

# Mettre en ligne, quand VOUS le décidez
npm run release
```

`npm run release` refuse de publier si vous n'êtes pas sur `main`, si des modifications ne sont pas commitées ou si le site contient une erreur.

---

## Étape 2 : Mettre le code sur GitHub (5 minutes)

Le dépôt existe : `https://github.com/Brayan-Clark/patine`. Dans le dossier `Patine` :
```bash
git push -u origin main
```
C'est sans risque : pousser `main` ne publie rien.

> Le dépôt est public, ce qui rend les heures de GitHub Actions illimitées et donc le robot gratuit. Ne mettez **jamais** de clé dans le code : les clés vont dans les *Secrets* (étape 3).

---

## Étape 3 : Préparer l'hébergement sur Cloudflare (20 minutes)

**Pourquoi Cloudflare et pas GitHub Pages ?** Les règles de GitHub Pages **interdisent** les sites surtout commerciaux. Cloudflare est **gratuit, autorise l'usage commercial**, et les visites de fichiers statiques y sont gratuites et illimitées.

> En 2026, Cloudflare a fusionné « Pages » dans **« Workers »**. Patine utilise donc *Workers + fichiers statiques* (voir `wrangler.jsonc`). Aucun code serveur ne tourne : Cloudflare sert simplement le dossier `dist/`.

1. Créez un compte gratuit sur [dash.cloudflare.com](https://dash.cloudflare.com).
2. Ouvrez une fois **Workers & Pages** dans le tableau de bord. Cela crée votre sous-domaine `xxx.workers.dev`, et le site aura l'adresse `https://patine.xxx.workers.dev`.
3. **API Token** : *My Profile → API Tokens → Create Token → modèle « Edit Cloudflare Workers » → Use template*. Choisissez votre compte dans *Account Resources*, puis *Continue → Create Token*. Copiez la clé (elle ne s'affiche qu'une fois).
4. Dans GitHub → **Settings → Secrets and variables → Actions** :
   - **Secrets** : `CLOUDFLARE_API_TOKEN` (la clé de l'étape 3) et `CLOUDFLARE_ACCOUNT_ID` ;
   - **Variables** : `CLOUDFLARE_PROJECT` = `patine` et `SITE_URL` = `https://patine.xxx.workers.dev` (ou votre domaine).

## Étape 3 bis : Le lancement 🚀

Quand le site vous plaît (`npm run dev` pour vérifier) :
```bash
npm run release
```
Suivez la publication dans **Actions → Production**. Quelques minutes plus tard, le site est en ligne.

**Activer le robot** (prix, bons plans, veille toutes les 6 h) : **Settings → Secrets and variables → Actions → Variables → New variable** `PATINE_LIVE` = `true`. Tant que cette variable n'existe pas, le robot planifié ne fait rien. Pour le couper, passez-la à `false`.

**Republier sans rien changer** (par exemple après avoir ajouté un secret) : **Actions → Production → Run workflow**.

**Nom de domaine (plus tard, environ 10 €/an) :** L'adresse `workers.dev` suffit pour démarrer et pour Awin. Un vrai domaine (`.fr`, `.com`) inspire plus confiance. Ajoutez-le dans Cloudflare (*Workers & Pages → patine → Settings → Domains & Routes*), puis mettez à jour la variable GitHub `SITE_URL`.

---

## Étape 4 : Se faire connaître de Google (15 minutes, juste après la mise en ligne)

**Google Search Console** est un outil **gratuit** de Google. Il sert à :
- **prévenir Google** que votre site existe et lui donner la liste des pages (le *sitemap*) ;
- voir **les recherches** qui amènent des visiteurs, et à quelle position vous apparaissez ;
- être **alerté** si une page pose problème (erreur, page non indexée, mobile).

Sans lui, Google finit par trouver le site, mais en plusieurs semaines. Avec lui, les pages sont souvent indexées en quelques jours.

**Mise en place :**
1. Allez sur [search.google.com/search-console](https://search.google.com/search-console) avec votre compte Google.
2. **Ajouter une propriété → « Préfixe de l'URL »**, puis entrez l'adresse exacte du site (par exemple `https://patine.xxx.workers.dev/`).
3. Méthode de validation **« Balise HTML »**. Google affiche une ligne comme `<meta name="google-site-verification" content="AbC123…">`. Copiez **uniquement** la valeur de `content`.
4. Collez-la dans `site.config.js → verification.google`, puis :
   ```bash
   git commit -am "Vérification Google" && git push && npm run release
   ```
5. Une fois la publication terminée, revenez dans Search Console et cliquez sur **Valider**.
6. Menu **Sitemaps** : entrez `sitemap.xml`, puis **Envoyer**.
7. *(Facultatif, 2 minutes)* Sur [Bing Webmaster Tools](https://www.bing.com/webmasters), choisissez **« Importer depuis Google Search Console »**. Bing alimente aussi DuckDuckGo et Ecosia.

> Les premiers chiffres apparaissent sous 2 à 3 jours. Ensuite, consultez le rapport **Performances** chaque semaine : il dit quels sujets attirent du monde, donc quels guides écrire ensuite.

*(Facultatif)* Statistiques de visite sans cookie : créez un compte [GoatCounter](https://www.goatcounter.com) et mettez le code dans `goatcounter`. Les clics vers les marchands sont alors comptés automatiquement.

---

## Étape 5 : S'inscrire sur Awin (30 minutes, réponse en quelques jours)

**Quand ?** Dès que le site est en ligne : il contient déjà 14 fiches et 10 guides.

1. Allez sur [awin.com/fr](https://www.awin.com/fr) → **Inscription éditeur**.
2. Remplissez **avec exactitude** :
   - **Résidence fiscale** : Madagascar.
   - **Type** : *Entrepreneur individuel / Sole trader* si vous n'avez pas de société. Mettez votre nom complet.
   - **Numéro fiscal** : votre NIF si vous en avez un, sinon le numéro demandé à la place (Awin accepte un autre identifiant si vous n'avez pas de numéro fiscal).
   - **Espace promotionnel** : l'URL de votre site.
   - **Type d'éditeur** : *Contenu / Site d'avis et de comparaison* (*Content / Review site*).
3. **Description à copier-coller** (à adapter) :

   > *Patine est un site éditorial francophone consacré aux objets durables (cuisine, outils, textile, bureau, électronique réparable). Chaque produit est analysé selon une méthode publique (l'Indice Patine) et comparé selon son coût par année d'usage. Nous publions des guides d'achat et d'entretien, un comparatif de prix mis à jour automatiquement à partir des flux produits, et une page de bons plans limitée aux vraies baisses de prix. Les liens d'affiliation sont clairement signalés. Nous n'utilisons ni publicité intrusive, ni cookies, ni achat de mots-clés de marque, ni incentive. Public visé : consommateurs français qui veulent acheter moins mais mieux.*

4. Payez le dépôt (1 à 5 €, remboursé) ou saisissez un **code d'invitation**.
5. Attendez l'e-mail de validation. Chaque dossier est vérifié à la main.

---

## Étape 6 : Postuler chez les marchands (au fil de l'eau)

Une fois accepté sur Awin, vous devez **postuler chez chaque marchand**.

1. **Annonceurs → Rechercher** : filtrez sur **France** et cherchez par thème (*cuisine, coutellerie, art de la table, outdoor, randonnée, électronique, papeterie*) ou par marque du catalogue.
2. Pour chacun, lisez les **conditions** : commission, durée du cookie, sources de trafic autorisées. Postulez avec un court message qui renvoie vers la fiche ou le guide où leurs produits apparaissent.
3. Une fois accepté, notez l'**ID annonceur** (`awinMid`) et ajoutez-le dans `site.config.js → merchants` ou sur une offre.

> Astuce : plusieurs marchands acceptent moins facilement les éditeurs hors de France. Mettez en avant votre **contenu en français** et votre **public français**. Un refus n'est pas définitif, vous pouvez repostuler quand le site a grandi.

---

## Étape 7 : Brancher le robot sur les vraies données (5 minutes)

1. Awin → **Toolbox → Create-a-Feed** : copier l'adresse complète du cadre **« Feed List Download »**, en haut de la page.
2. GitHub → Secrets → ajoutez **`AWIN_FEED_LIST_URL`**.
3. Vérifiez que la variable `PATINE_LIVE` vaut `true`, puis lancez **Actions → Production → Run workflow**. Dès lors, toutes les 6 heures :
   - les photos et les **prix réels** apparaissent sur les fiches ;
   - la page **Bons plans** se remplit toute seule ;
   - l'**historique des prix** commence (la courbe apparaît après 7 relevés) ;
   - un **ticket « Nouveaux candidats »** liste les produits à ajouter. À vous de choisir.

---

## Étape 8 : Faire venir des visiteurs (en continu)

| Action | Rythme | Effet |
|---|---|---|
| **Un nouveau guide** (`content/guides/`) | 1 par semaine | Le levier n° 1 du référencement |
| **Un nouvel objet** validé depuis le ticket du robot | 2 à 4 par mois | Plus de pages, plus de ventes |
| **Pinterest** : épinglez les images `assets/og/*.png` avec un lien vers la fiche | 3 à 5 épingles par semaine | Très efficace pour la cuisine et la maison en France |
| **Groupes et forums** (cuisine, randonnée, zéro déchet) : partagez un guide utile, pas un lien nu | Occasionnel | Premiers visiteurs |
| **Mettre à jour** les vieux guides (dates, nouveaux objets) | Chaque mois | Google valorise le contenu frais |

**Idées de guides qui marchent bien :** « meilleure poêle pour induction durable », « cocotte en fonte : Staub ou Le Creuset », « sac à dos pour la vie », « montre sans pile », « cadeau de mariage durable », « liste de mariage zéro déchet », « fête des pères : 7 objets qui durent ».

> 💡 **Ce qui vous distinguera vraiment :** vos **vraies photos** et votre **vrai avis** sur des objets que vous possédez. Même deux ou trois objets testés pour de vrai donnent beaucoup de crédibilité au site.

---

## Étape 9 : Amazon, plus tard (quand le site a du trafic)

Amazon.fr reste intéressant grâce à son taux de conversion, mais :
- **Paiement :** le virement n'est possible que vers une banque de la zone euro, du Royaume-Uni ou des États-Unis (52 pays). Une piste à **vérifier** : un **compte de réception en euros Payoneer** (IBAN européen). Contrôlez qu'Amazon l'accepte avant de compter dessus.
- **Activation :** il faut **3 ventes en 180 jours** après l'inscription, sinon le compte est fermé (on peut refaire une demande).
- **API (photos et prix Amazon sur le site) :** il faut **10 ventes sur les 30 derniers jours**. Ensuite, ajoutez les secrets `AMAZON_CREDENTIAL_ID`, `AMAZON_CREDENTIAL_SECRET` et `AMAZON_PARTNER_TAG`, ainsi que les ASIN dans le catalogue.

👉 Inscrivez-vous à Amazon seulement quand le site reçoit **quelques centaines de visiteurs par jour**, sinon le délai de 180 jours risque d'expirer.

---

## Étape 10 : Recevoir l'argent

1. **Ventes** : les commissions apparaissent « en attente » dans Awin.
2. **Validation** par le marchand, souvent **30 à 90 jours** (le temps du délai de rétractation et des retours).
3. **Seuil** : réglez-le au minimum, **20 €**, dans *Account → Payment Details* (sinon le seuil par défaut est de 50).
4. **Payoneer** : dans Awin, choisissez Payoneer et **créez le compte depuis Awin** (un compte Payoneer existant ne peut pas être relié). Préparez votre CIN ou passeport et un justificatif d'adresse.
5. **Paiement** le 1er ou le 15 du mois sur Payoneer.
6. **Retrait** vers votre compte bancaire malgache en ariary (environ 2 % de frais, en plus de la conversion). Vérifiez les frais exacts dans votre compte Payoneer.

---

## Étape 11 : Impôts et formalités

*Ceci n'est pas un conseil fiscal : renseignez-vous auprès du centre fiscal de votre ville ou d'un comptable.*

- **À Madagascar :** des revenus réguliers tirés d'Internet sont des revenus d'activité. Le plus simple est souvent de s'immatriculer en **entreprise individuelle** (obtention d'un **NIF** et d'une **carte statistique**). Les petites activités relèvent en général d'un **impôt synthétique** calculé sur le chiffre d'affaires. Le NIF facilite aussi Awin, la banque et Payoneer.
- **Devises :** des règles de change s'appliquent aux recettes en devises. Demandez à votre banque comment sont traités les virements Payoneer entrants.
- **Côté Awin :** Awin émet lui-même les factures (*self-billing*). Vous n'avez pas de facture à faire. Une retenue à la source peut s'appliquer selon les cas.
- **Côté France :** les mentions légales et la mention d'affiliation sont déjà en place sur le site. Gardez-les à jour.

---

## Calendrier réaliste

| Période | Objectif |
|---|---|
| **Semaine 1** | Étapes 1 à 5 : `npm run release`, Search Console, candidature Awin |
| **Semaines 2 à 4** | Acceptation Awin, 5 à 10 candidatures marchands, clé de flux branchée, 3 nouveaux guides |
| **Mois 2 et 3** | 1 guide par semaine, Pinterest, premières visites Google |
| **Mois 3 à 6** | Premières ventes, premières commissions validées |
| **Mois 6 et après** | Premier paiement Payoneer, ouverture du compte bancaire si ce n'est pas déjà fait, Amazon si le trafic le justifie |

Bon courage ! Le site est prêt. Désormais, ce sont la régularité du contenu et la patience qui feront les gains.
