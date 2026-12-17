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
    awinPublisherId: '',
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
    watchKeywords: ['garantie a vie', 'garantie 25 ans', 'fonte', 'acier carbone', 'reparable'],
    // Mots qui écartent un produit de la veille (accessoires, consommables, lots…)
    ignoreWords: ['etui', 'lot de', 'housse', 'recharge', 'cartouche', 'joint', 'accessoire', 'piece detachee', 'pochette', 'support'],
    maxCandidates: 25,
  },

  // Mesure d'audience sans cookie (pas de bandeau RGPD nécessaire).
  // Créez un compte gratuit sur https://www.goatcounter.com et mettez le code, ex. "patine".
  goatcounter: '',

  // Mentions légales (obligatoires — LCEN art. 6 pour un site visant la France).
  editor: {
    name: '[Votre nom ou raison sociale]',
    address: '[Votre adresse postale, ville, Madagascar]',
    email: '[contact@votre-domaine.fr]',
    director: '[Nom du directeur de la publication]',
    // Facultatif : NIF / STAT si vous êtes immatriculé à Madagascar
    registration: '',
  },

  // Page « Qui sommes-nous » : une vraie personne rassure Google, Awin et les marques.
  about: {
    person: '[Votre prénom]',
    bio: "[2-3 phrases sur vous : pourquoi les objets durables vous passionnent, ce que vous possédez et utilisez depuis des années…]",
  },

  // Formulaire de contact sans serveur. Créez un formulaire gratuit sur
  // https://formspree.io ou https://web3forms.com et collez l'URL d'envoi (action).
  // Vide = simple lien e-mail.
  contactFormAction: '',

  // Hébergeur affiché dans les mentions légales.
  host: 'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis (Cloudflare Pages)',
};
