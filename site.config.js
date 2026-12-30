// ─────────────────────────────────────────────────────────────
//  PATINE — configuration centrale
//  C'est LE fichier à modifier pour brancher vos identifiants
//  d'affiliation. Tout le reste se régénère avec `npm run build`.
// ─────────────────────────────────────────────────────────────

export default {
  name: 'Patine',
  tagline: 'Les objets qui vieillissent bien',
  description:
    "Patine sélectionne les objets conçus pour durer des décennies : poêles, couteaux, sacs, stylos… Notés avec l'Indice Patine et le coût réel par année d'usage.",

  // URL publique du site, sans slash final.
  // GitHub Pages : https://<pseudo>.github.io  — le workflow la remplit tout seul.
  url: process.env.SITE_URL || 'http://localhost:4173',
  // Sous-dossier : "/patine" pour https://<pseudo>.github.io/patine/
  // Mettez "" si vous utilisez un nom de domaine personnalisé.
  basePath: process.env.BASE_PATH ?? '',
  // Nom de domaine personnalisé (crée le fichier CNAME), ex. 'patine.fr'
  domain: '',

  lang: 'fr',
  locale: 'fr_FR',
  author: 'La rédaction Patine',

  // ── Affiliation ────────────────────────────────────────────
  // Laissez vide tant que vous n'êtes pas inscrit : les liens
  // fonctionnent quand même (sans commission).
  affiliates: {
    // https://partenaires.amazon.fr → « Identifiant de suivi », ex. "patine-21"
    amazonTag: '',
    // https://www.awin.com → votre « Publisher ID » (chiffres)
    awinPublisherId: '3191991',
  },

  // Marchands. `awinMid` = identifiant de l'annonceur sur Awin, à renseigner
  // une fois votre candidature acceptée chez cet annonceur.
  merchants: {
    amazon: { label: 'Amazon', kind: 'amazon' },
    marque: { label: 'Site officiel', kind: 'direct' },
    fnac: { label: 'Fnac', kind: 'awin', awinMid: '' },
    darty: { label: 'Darty', kind: 'awin', awinMid: '' },
  },

  // ── Données réelles & veille automatique ───────────────────
  // Les CLÉS ne vont jamais ici : elles se mettent dans GitHub →
  // Settings → Secrets and variables → Actions (voir README).
  live: {
    // Seuil pour qu'un objet apparaisse dans « Bons plans » :
    // baisse d'au moins X % sous le prix barré du marchand ou sous la médiane 90 jours.
    dealThreshold: 10,
    // Veille « nouveaux produits » : marques et mots-clés surveillés dans les flux.
    // Les trouvailles arrivent dans un ticket GitHub pour validation.
    watchBrands: [
      'Opinel', 'Lodge', 'de Buyer', 'Staub', 'Le Creuset', 'Bialetti', 'Peugeot', 'Duralex',
      'Leatherman', 'Victorinox', 'Darn Tough', 'Fjällräven', 'Lamy', 'Casio', 'Fairphone',
      'Mauviel', 'Pyrex', 'Kaweco', 'Patagonia',
    ],
    watchKeywords: ['garantie a vie', 'garantie 25 ans', 'poele en fonte', 'cocotte en fonte', 'acier carbone', 'reparable'],
    // Mots qui écartent un produit de la veille (accessoires, consommables, lots…)
    ignoreWords: ['encens', 'decoration', 'etui', 'lot de', 'housse', 'recharge', 'cartouche', 'joint', 'accessoire', 'piece detachee', 'pochette', 'support'],
    maxCandidates: 25,
  },

  // Mesure d'audience sans cookie (pas de bandeau RGPD nécessaire).
  // Créez un compte gratuit sur https://www.goatcounter.com et mettez le code, ex. "patine".
  goatcounter: '',

  // Mentions légales (obligatoires — LCEN art. 6 pour un site visant la France).
  editor: {
    name: 'Clarco Raherinandrasana',
    // ⚠️ Complétez avec votre adresse postale complète (rue/quartier) : exigée pour un site commercial.
    address: 'Scama Antsiranana 201 (Diego-Suarez), Madagascar',
    email: 'brayanraherinandrasana@gmail.com',
    director: 'Clarco Raherinandrasana',
    // Facultatif : NIF / STAT si vous êtes immatriculé à Madagascar
    registration: '',
  },

  // Page « Qui sommes-nous » : une vraie personne rassure Google, Awin et les marques.
  about: {
    person: 'Clarco Raherinandrasana',
    role: 'Fondateur de Patine · développeur full-stack',
    location: 'Antsiranana (Diego-Suarez), Madagascar',
    hook: 'Mon métier, c’est de construire des logiciels pensés pour durer. Patine applique la même exigence aux objets du quotidien.',
    bio: [
      'Je suis développeur full-stack et mobile depuis 2018, aujourd’hui chez MADA-Digital, à Antsiranana. Dans mon travail, un bon système se reconnaît à trois choses : il est solide, on peut le réparer, et il vieillit bien au lieu de devoir être réécrit tous les deux ans.',
      'J’ai créé Patine parce que j’ai voulu appliquer ces mêmes critères aux objets qu’on achète. Une poêle, un couteau, un téléphone : est-ce bien construit ? Peut-on le réparer ? Combien coûte-t-il vraiment, une fois divisé par ses années de service ? L’Indice Patine et le coût par année d’usage sont nés de ces questions.',
      'Je suis aussi passionné d’open source, et le site lui-même est construit dans cet esprit : léger, rapide, sans cookie ni publicité, et ses prix sont relevés automatiquement plusieurs fois par jour.',
    ],
    links: {
      Portfolio: 'https://clarco-mada-digital.github.io',
      LinkedIn: 'https://www.linkedin.com/in/clarco-raherinandrasana',
      GitHub: 'https://github.com/clarco-mada-digital',
    },
  },

  // Codes de vérification (Google Search Console → « Balise HTML », Bing Webmaster Tools).
  // Collez uniquement la valeur de content="…".
  verification: {
    google: '9155XkrNt5In2FOQykNS_VLLIdPubfuaQrvceizzkGs',
    bing: '',
    // Pinterest → Paramètres → Revendiquer → site web → « Ajouter une balise HTML » : valeur de content="…"
    pinterest: 'de9873ca828e905e94c56675fc1fd454',
    // IndexNow (Bing, Yandex, Seznam…) : clé PUBLIQUE, publiée dans /<clé>.txt. Prévenus à chaque mise en production.
    indexnow: '4c28768e83c9004eba03ba379dfafe2f',
  },

  // Formulaire de contact sans serveur. Créez un formulaire gratuit sur
  // https://formspree.io ou https://web3forms.com et collez l'URL d'envoi (action).
  // Vide = simple lien e-mail.
  contactFormAction: '',

  // Hébergeur affiché dans les mentions légales.
  host: 'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis (Cloudflare Pages)',
};
