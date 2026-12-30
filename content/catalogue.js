// ─────────────────────────────────────────────────────────────
//  Catalogue Patine
//  • price      : budget indicatif du marché en € (pas un prix marchand)
//  • lifespan   : durée de service estimée, en années, avec un entretien normal
//  • cheap      : l'alternative bas de gamme qu'on finit par racheter
//  • scores     : notes de 0 à 10 (voir /methode/)
//  • offers     : liens d'achat. Pour Amazon, `asin` (idéal) ou `query` (recherche).
//  • kind       : illustration gravée utilisée (voir src/illustrations.js)
//  • match      : règles pour retrouver l'objet dans les catalogues marchands
//                 (flux Awin) — sans accents ni majuscules :
//                 all = tous ces mots, any = au moins un, none = aucun.
//                 Les prix hors de 0,4× – 2,5× le budget sont ignorés.
//  • offers     : asin: 'B0…' active photo + prix réels via l'API Amazon.
// ─────────────────────────────────────────────────────────────

export const categories = [
  {
    slug: 'cuisine',
    name: 'Cuisine',
    title: 'Ustensiles de cuisine durables',
    intro:
      "La fonte, l'acier carbone et le verre trempé traversent les générations. Ici, pas de revêtement qui s'écaille au bout de deux ans : des ustensiles qui s'améliorent à l'usage.",
  },
  {
    slug: 'outils',
    name: 'Outils de poche',
    title: 'Couteaux et outils de poche faits pour durer',
    intro:
      "Une lame qu'on affûte, une pince qu'on fait réparer, un mécanisme sans électronique. Les outils de poche sont souvent les premiers objets qu'on transmet.",
  },
  {
    slug: 'textile',
    name: 'Textile & sacs',
    title: 'Vêtements et bagagerie à longue durée de vie',
    intro:
      "Des fibres choisies pour l'usure, des coutures renforcées et des marques qui assument une garantie. Le textile durable existe, il est simplement plus rare.",
  },
  {
    slug: 'bureau',
    name: 'Bureau',
    title: "Objets de bureau et d'écriture increvables",
    intro:
      "Le stylo qu'on recharge au lieu de jeter, la montre qui tient sur une pile pendant des années : le bureau est plein de petits objets qui peuvent durer toute une carrière.",
  },
  {
    slug: 'tech',
    name: 'Tech réparable',
    title: 'Électronique réparable et durable',
    intro:
      "Dans la tech, durer veut dire : pièces détachées disponibles, batterie remplaçable et mises à jour suivies. Une poignée de fabricants jouent vraiment le jeu.",
  },
];

export const products = [
  // ── CUISINE ──────────────────────────────────────────────
  {
    slug: 'poele-fonte-lodge',
    name: 'Poêle en fonte 26 cm',
    brand: 'Lodge',
    category: 'cuisine',
    kind: 'skillet',
    since: 1896,
    origin: 'États-Unis',
    price: 45,
    lifespan: 50,
    cheap: { label: 'Poêle antiadhésive premier prix', price: 18, lifespan: 2 },
    scores: { materiaux: 10, reparabilite: 9, garantie: 6, intemporalite: 10, usage: 10 },
    verdict: "La poêle qu'on lègue. Lourde, increvable, meilleure chaque année.",
    summary:
      "Une seule pièce de fonte, pas de manche vissé, pas de revêtement chimique : il n'y a littéralement rien à casser. La poêle est livrée pré-culottée à l'huile végétale ; chaque cuisson renforce sa couche antiadhésive naturelle. Elle passe du feu au four, et même sur un barbecue.",
    pros: [
      'Monobloc : aucune pièce ne peut se dévisser ou fondre',
      "Compatible tous feux, induction et four",
      "Rouille ? Un coup de paille de fer et un nouveau culottage la remettent à neuf",
      "Prix très bas pour un objet qui dure plusieurs générations",
    ],
    cons: [
      "Lourde (environ 2,3 kg) : pas idéale pour faire sauter les aliments",
      "Demande un minimum d'entretien (sécher, huiler)",
      "Monte lentement en température",
    ],
    care: [
      "Laver à l'eau chaude, sans trempage prolongé",
      "Sécher immédiatement sur le feu quelques secondes",
      "Passer une fine couche d'huile avant de ranger",
    ],
    warranty: 'Garantie fabricant contre les défauts de fabrication.',
    match: { all: ['lodge', 'poele'], any: ['26', '10,25', '10.25', 'l8sk3'], none: ['couvercle', 'manique', 'poignee'] },
    offers: [
      { merchant: 'amazon', query: 'Lodge poêle fonte 26 cm L8SK3' },
      { merchant: 'marque', url: 'https://www.lodgecastiron.com/' },
    ],
  },
  {
    slug: 'poele-acier-de-buyer-mineral-b',
    name: 'Poêle en acier Mineral B 28 cm',
    brand: 'de Buyer',
    category: 'cuisine',
    kind: 'pan',
    since: 1830,
    origin: 'France (Vosges)',
    price: 55,
    lifespan: 40,
    cheap: { label: 'Poêle antiadhésive milieu de gamme', price: 30, lifespan: 3 },
    scores: { materiaux: 9, reparabilite: 9, garantie: 6, intemporalite: 9, usage: 9 },
    verdict: "La poêle des cuisiniers professionnels, plus légère que la fonte.",
    summary:
      "De l'acier carbone, une protection à la cire d'abeille, un manche riveté : c'est la poêle des brasseries françaises. Elle noircit avec le temps — c'est sa patine, et c'est ce qui la rend antiadhésive. Parfaite pour saisir viandes et légumes à feu vif.",
    pros: [
      "Saisie exceptionnelle à haute température",
      'Plus légère et réactive que la fonte',
      "Fabriquée en France, dans les Vosges",
      "Sans PFAS ni revêtement",
    ],
    cons: [
      'Culottage initial obligatoire',
      "N'aime pas les aliments acides (tomate, vin) au début",
      'Ne va pas au lave-vaisselle',
    ],
    care: [
      "Culotter avant la première utilisation (huile + pelures de pommes de terre)",
      "Rincer à l'eau chaude, sans détergent agressif",
      'Sécher et huiler légèrement',
    ],
    warranty: 'Garantie fabricant contre les défauts de fabrication.',
    match: { all: ['de buyer', 'mineral b'], any: ['28'], none: ['wok', 'crepe', 'couvercle'] },
    offers: [
      { merchant: 'amazon', query: 'de Buyer Mineral B poêle 28 cm' },
      { merchant: 'marque', url: 'https://www.debuyer.com/' },
    ],
  },
  {
    slug: 'cocotte-fonte-staub',
    name: 'Cocotte ronde en fonte émaillée 24 cm',
    brand: 'Staub',
    category: 'cuisine',
    kind: 'dutchoven',
    since: 1974,
    origin: 'France (Alsace)',
    price: 260,
    lifespan: 50,
    cheap: { label: 'Cocotte émaillée premier prix', price: 45, lifespan: 5 },
    scores: { materiaux: 10, reparabilite: 7, garantie: 9, intemporalite: 10, usage: 8 },
    verdict: 'Un investissement de mariage qui fait encore les mijotés des petits-enfants.',
    summary:
      "La cocotte alsacienne par excellence : fonte épaisse, émail noir mat intérieur et couvercle à picots qui fait retomber la condensation sur les aliments. Elle sert pour les braisés, le pain, les soupes, et passe de la plaque à la table.",
    pros: [
      'Couvercle à picots : arrosage continu, viandes très fondantes',
      'Émail intérieur noir mat qui ne se tache pas',
      'Fabriquée en France',
      'Garde la chaleur très longtemps à table',
    ],
    cons: [
      'Prix élevé à l’achat',
      "L'émail craint les chocs violents",
      'Lourde (environ 4,5 kg)',
    ],
    care: [
      "Éviter les chocs thermiques (pas d'eau froide dans une cocotte brûlante)",
      'Ustensiles en bois ou silicone',
      'Laver à la main pour préserver l’émail',
    ],
    warranty: 'Garantie fabricant longue durée (voir conditions de la marque).',
    match: { all: ['staub', 'cocotte'], any: ['24'], none: ['ovale', 'mini', 'couvercle'] },
    offers: [
      { merchant: 'amazon', query: 'Staub cocotte ronde 24 cm fonte' },
      { merchant: 'marque', url: 'https://www.zwilling.com/fr/staub/' },
    ],
  },
  {
    slug: 'cafetiere-bialetti-moka-express',
    name: 'Cafetière Moka Express 6 tasses',
    brand: 'Bialetti',
    category: 'cuisine',
    kind: 'moka',
    since: 1933,
    origin: 'Italie (design)',
    price: 35,
    lifespan: 25,
    cheap: { label: 'Machine à capsules d’entrée de gamme', price: 70, lifespan: 4 },
    scores: { materiaux: 8, reparabilite: 10, garantie: 5, intemporalite: 10, usage: 10 },
    verdict: 'Trois pièces, aucune électronique, un joint à changer tous les ans. Point.',
    summary:
      "Inventée en 1933, la Moka Express n'a presque pas changé. Aluminium octogonal, une valve, un filtre, un joint : tout se remplace pour quelques euros. Aucun déchet de capsule, aucun moteur qui lâche.",
    pros: [
      'Joint et filtre remplaçables pour quelques euros',
      'Zéro capsule, zéro électricité (hors plaque)',
      'Design iconique, au musée du design',
    ],
    cons: [
      "Aluminium : pas compatible induction sans adaptateur",
      'Ne passe pas au lave-vaisselle',
      'Café corsé, pas un vrai espresso',
    ],
    care: [
      'Rincer à l’eau claire uniquement, sans savon',
      'Changer le joint en caoutchouc quand il durcit',
      'Laisser sécher démontée',
    ],
    warranty: 'Garantie légale ; pièces détachées vendues séparément.',
    match: { all: ['bialetti', 'moka express'], any: ['6 tasses', '6 t'], none: ['joint', 'induction', 'filtre'] },
    offers: [
      { merchant: 'amazon', query: 'Bialetti Moka Express 6 tasses' },
      { merchant: 'marque', url: 'https://www.bialetti.com/' },
    ],
  },
  {
    slug: 'moulin-poivre-peugeot-paris',
    name: 'Moulin à poivre Paris u’Select 22 cm',
    brand: 'Peugeot',
    category: 'cuisine',
    kind: 'mill',
    since: 1874,
    origin: 'France (Franche-Comté)',
    price: 45,
    lifespan: 40,
    cheap: { label: 'Moulin jetable de supermarché', price: 4, lifespan: 0.25 },
    scores: { materiaux: 9, reparabilite: 7, garantie: 10, intemporalite: 10, usage: 9 },
    verdict: 'Le mécanisme est garanti à vie. Le reste est en hêtre massif.',
    summary:
      "Peugeot fabrique des moulins depuis 1874. Le mécanisme en acier cémenté du Paris est garanti à vie, et la bague u'Select règle la mouture en six crans, du très fin au grossier. Un objet qu'on voit sur les tables depuis plus d'un siècle.",
    pros: [
      'Mécanisme garanti à vie par la marque',
      'Six réglages de mouture',
      'Fabriqué en France',
    ],
    cons: [
      'Le bois naturel craint l’eau',
      'Plus cher qu’un moulin standard',
    ],
    care: [
      'Ne jamais passer sous l’eau',
      'Ne moudre que du poivre sec (le sel humide corrode l’acier)',
      'Essuyer avec un chiffon sec',
    ],
    warranty: 'Mécanisme garanti à vie par Peugeot Saveurs.',
    match: { all: ['peugeot', 'paris'], any: ['22'], none: ['sel', 'electrique', 'coffret'] },
    offers: [
      { merchant: 'amazon', query: 'Peugeot moulin poivre Paris u select 22 cm' },
      { merchant: 'marque', url: 'https://www.peugeot-saveurs.com/' },
    ],
  },
  {
    slug: 'verres-duralex-picardie',
    name: 'Verres Picardie 25 cl (lot de 6)',
    brand: 'Duralex',
    category: 'cuisine',
    kind: 'glass',
    since: 1954,
    origin: 'France (Loiret)',
    price: 20,
    lifespan: 20,
    cheap: { label: 'Lot de verres fins premier prix', price: 8, lifespan: 2 },
    scores: { materiaux: 9, reparabilite: 2, garantie: 5, intemporalite: 10, usage: 10 },
    verdict: 'Le verre de cantine que tout le monde a cassé… beaucoup moins que les autres.',
    summary:
      "Verre trempé, fabriqué à La Chapelle-Saint-Mesmin depuis les années 1950. Le Picardie supporte le lave-vaisselle, les chocs du quotidien et les écarts de température. Sa forme à pans est devenue un classique du design français.",
    pros: [
      'Verre trempé très résistant aux chocs',
      'Va au lave-vaisselle et au micro-ondes',
      'Fabriqué en France',
      'Empilable',
    ],
    cons: [
      "S'il casse, il éclate en petits morceaux (propre au verre trempé)",
      'Non réparable par nature',
    ],
    care: ['Éviter les chocs sur la tranche', 'Lave-vaisselle sans souci'],
    warranty: 'Garantie légale.',
    match: { all: ['duralex', 'picardie'], any: ['25'], none: ['bol', 'assiette'] },
    offers: [
      { merchant: 'amazon', query: 'Duralex Picardie 25 cl lot de 6' },
      { merchant: 'marque', url: 'https://www.duralex.com/' },
    ],
  },

  // ── OUTILS ───────────────────────────────────────────────
  {
    slug: 'couteau-opinel-n8',
    name: 'Couteau N°8 lame carbone',
    brand: 'Opinel',
    category: 'outils',
    kind: 'knife',
    since: 1890,
    origin: 'France (Savoie)',
    price: 16,
    lifespan: 40,
    cheap: { label: 'Couteau pliant bas de gamme', price: 8, lifespan: 2 },
    scores: { materiaux: 8, reparabilite: 8, garantie: 5, intemporalite: 10, usage: 10 },
    verdict: 'Le meilleur rapport « durée de vie / prix » de tout le catalogue.',
    summary:
      "Un manche en hêtre, une lame en acier carbone et la bague Virobloc qui verrouille la lame. Depuis 1890, l'Opinel est le couteau du pique-nique et de l'atelier. La lame carbone se patine et coupe mieux que l'inox après affûtage.",
    pros: [
      'Coût par année ridiculement bas',
      'Lame carbone très facile à affûter',
      'Bague de sécurité Virobloc',
      'Fabriqué en Savoie',
    ],
    cons: [
      'La lame carbone rouille si on la laisse mouillée',
      'Le bois gonfle avec l’humidité',
    ],
    care: [
      'Essuyer la lame après usage',
      'Une goutte d’huile alimentaire sur la lame de temps en temps',
      "Ne pas tremper le manche dans l'eau",
    ],
    warranty: 'Garantie légale.',
    match: { all: ['opinel'], any: ['n°8', 'n8', 'no8', 'n° 8'], none: ['inox', 'etui', 'coffret', 'lot'] },
    offers: [
      { merchant: 'amazon', query: 'Opinel N°8 carbone hêtre' },
      { merchant: 'marque', url: 'https://www.opinel.com/' },
    ],
  },
  {
    slug: 'pince-leatherman-wave-plus',
    name: 'Pince multifonction Wave+',
    brand: 'Leatherman',
    category: 'outils',
    kind: 'multitool',
    since: 1983,
    origin: 'États-Unis',
    price: 150,
    lifespan: 30,
    cheap: { label: 'Pince multifonction sans marque', price: 20, lifespan: 2 },
    scores: { materiaux: 9, reparabilite: 8, garantie: 10, intemporalite: 8, usage: 8 },
    verdict: "Une boîte à outils dans la poche, garantie 25 ans.",
    summary:
      "Dix-huit outils en acier inoxydable, dont les lames sont accessibles d'une main, pince fermée. Les coupe-fils sont remplaçables. Leatherman garantit ses outils 25 ans : c'est rare, et c'est un engagement de durabilité.",
    pros: [
      'Garantie fabricant de 25 ans',
      'Coupe-fils remplaçables',
      'Lames accessibles pince fermée',
    ],
    cons: ['Prix élevé', 'Environ 240 g : se sent dans la poche'],
    care: ['Nettoyer à l’eau tiède et sécher', 'Une goutte d’huile sur les pivots'],
    warranty: 'Garantie fabricant de 25 ans.',
    match: { all: ['leatherman', 'wave'], none: ['etui', 'embout', 'bit'] },
    offers: [
      { merchant: 'amazon', query: 'Leatherman Wave Plus' },
      { merchant: 'marque', url: 'https://www.leatherman.com/' },
    ],
  },
  {
    slug: 'couteau-suisse-victorinox-spartan',
    name: 'Couteau suisse Spartan',
    brand: 'Victorinox',
    category: 'outils',
    kind: 'swiss',
    since: 1884,
    origin: 'Suisse',
    price: 30,
    lifespan: 40,
    cheap: { label: 'Couteau multifonction gadget', price: 10, lifespan: 2 },
    scores: { materiaux: 9, reparabilite: 7, garantie: 10, intemporalite: 10, usage: 9 },
    verdict: '12 fonctions, 60 grammes, une garantie à vie contre les défauts.',
    summary:
      "Le couteau suisse le plus simple de la gamme, et sans doute le plus utile : deux lames, ouvre-boîte, décapsuleur, tire-bouchon, poinçon. Victorinox garantit ses couteaux à vie contre les défauts de matériau et de fabrication.",
    pros: [
      'Garantie à vie contre les défauts',
      'Léger et compact',
      'Service de réparation de la marque',
    ],
    cons: ['Lames moins faciles à affûter qu’un Opinel carbone', 'Pas de verrouillage de lame'],
    care: ['Rincer à l’eau tiède', 'Huiler les articulations une fois par an'],
    warranty: 'Garantie à vie contre les défauts de matériau et de fabrication.',
    match: { all: ['victorinox', 'spartan'], none: ['etui', 'ps', 'lite'] },
    offers: [
      { merchant: 'amazon', query: 'Victorinox Spartan couteau suisse' },
      { merchant: 'marque', url: 'https://www.victorinox.com/' },
    ],
  },

  // ── TEXTILE & SACS ───────────────────────────────────────
  {
    slug: 'chaussettes-darn-tough',
    name: 'Chaussettes de randonnée en mérinos',
    brand: 'Darn Tough',
    category: 'textile',
    kind: 'sock',
    since: 2004,
    origin: 'États-Unis (Vermont)',
    price: 28,
    lifespan: 10,
    cheap: { label: 'Chaussettes de sport en coton', price: 5, lifespan: 0.5 },
    scores: { materiaux: 9, reparabilite: 4, garantie: 10, intemporalite: 8, usage: 9 },
    verdict: 'Des chaussettes garanties à vie. Oui, des chaussettes.',
    summary:
      "Tricotées serrées dans le Vermont, en laine mérinos, avec une garantie à vie sans conditions : si elles se trouent, la marque les remplace. Elles ne retiennent pas les odeurs et sèchent vite.",
    pros: [
      'Garantie à vie sans conditions',
      'Mérinos : anti-odeurs et thermorégulant',
      'Tricot très dense, résistant aux frottements',
    ],
    cons: ['Prix d’une paire élevé', 'Renvoi aux États-Unis pour la garantie'],
    care: ['Lavage à 30 °C, à l’envers', 'Pas de sèche-linge'],
    warranty: 'Garantie à vie sans conditions.',
    match: { all: ['darn tough'] },
    offers: [
      { merchant: 'amazon', query: 'Darn Tough chaussettes mérinos' },
      { merchant: 'marque', url: 'https://darntough.com/' },
    ],
  },
  {
    slug: 'sac-fjallraven-kanken',
    name: 'Sac à dos Kånken',
    brand: 'Fjällräven',
    category: 'textile',
    kind: 'backpack',
    since: 1978,
    origin: 'Suède (design)',
    price: 100,
    lifespan: 15,
    cheap: { label: 'Sac à dos de supermarché', price: 20, lifespan: 2 },
    scores: { materiaux: 8, reparabilite: 7, garantie: 7, intemporalite: 10, usage: 8 },
    verdict: 'Conçu en 1978 pour protéger le dos des écoliers suédois. Toujours là.',
    summary:
      "Tissu Vinylon F très résistant, forme rectangulaire et poignées doubles. Le Kånken a été pensé pour les écoliers et n'a presque pas changé. Il s'use sans s'abîmer, et les réparations simples (coutures, sangles) se font chez n'importe quel cordonnier.",
    pros: [
      'Tissu imperméable et indéchirable au quotidien',
      'Formes et couleurs intemporelles',
      'Réparable chez un retoucheur',
    ],
    cons: ['Peu de rembourrage dans les bretelles', 'Pas de dos ventilé'],
    care: ['Nettoyer à l’éponge, sans machine', 'Laisser sécher à l’air'],
    warranty: 'Garantie fabricant (voir conditions de la marque).',
    match: { all: ['fjallraven', 'kanken'], none: ['mini', 'laptop', 'sling', 'trousse', 'pencil'] },
    offers: [
      { merchant: 'amazon', query: 'Fjällräven Kånken sac à dos' },
      { merchant: 'marque', url: 'https://www.fjallraven.com/' },
    ],
  },

  {
    slug: 'doudoune-patagonia-nano-puff',
    name: 'Doudoune synthétique Nano Puff',
    brand: 'Patagonia',
    category: 'textile',
    kind: 'jacket',
    since: 2008,
    origin: 'États-Unis (design)',
    price: 230,
    lifespan: 10,
    cheap: { label: 'Doudoune légère premier prix', price: 40, lifespan: 2 },
    scores: { materiaux: 8, reparabilite: 9, garantie: 9, intemporalite: 8, usage: 9 },
    verdict: 'Une doudoune que la marque répare au lieu de la remplacer.',
    summary:
      "Isolation synthétique PrimaLoft, qui garde sa chaleur même humide, et tissu extérieur recyclé. Elle se compresse dans sa propre poche et se porte autant en ville qu'en randonnée. Surtout, Patagonia répare ses vêtements : fermeture, accroc ou couture, la doudoune repart pour des années.",
    pros: [
      'Chaude même mouillée, contrairement au duvet',
      'Service de réparation de la marque (Worn Wear)',
      'Garantie Ironclad contre les défauts',
      'Légère et compressible',
    ],
    cons: ['Prix élevé neuf', 'Moins chaude que le duvet à poids égal'],
    care: ['Lavage en machine à 30 °C, fermetures fermées', 'Séchage à basse température ou à l’air', 'Faire réparer un accroc au lieu de le laisser s’agrandir'],
    warranty: 'Garantie Ironclad Patagonia et service de réparation (voir conditions de la marque).',
    match: { all: ['patagonia', 'nano'], none: ['sans manche', 'gilet', 'enfant', 'kid', 'bebe', 'baby', 'sac', 'pouch'] },
    offers: [
      { merchant: 'amazon', query: 'Patagonia Nano Puff doudoune' },
      { merchant: 'marque', url: 'https://eu.patagonia.com/' },
    ],
  },
  {
    slug: 'polaire-patagonia-r1',
    name: 'Polaire technique R1',
    brand: 'Patagonia',
    category: 'textile',
    kind: 'jacket',
    since: 1999,
    origin: 'États-Unis (design)',
    price: 170,
    lifespan: 12,
    cheap: { label: 'Polaire de grande surface', price: 15, lifespan: 2 },
    scores: { materiaux: 9, reparabilite: 8, garantie: 9, intemporalite: 9, usage: 8 },
    verdict: 'La polaire des alpinistes, quasiment inchangée depuis 1999.',
    summary:
      "Tissu à petite grille qui laisse respirer pendant l'effort et garde la chaleur à l'arrêt. Contrairement aux polaires bon marché, elle ne bouloche presque pas et garde sa forme lavage après lavage. Une couche intermédiaire qu'on garde une décennie.",
    pros: [
      'Respirante à l’effort, chaude à l’arrêt',
      'Ne bouloche pas, garde sa forme',
      'Réparable par la marque',
    ],
    cons: ['Laisse passer le vent : il faut une veste par-dessus', 'Coupe ajustée'],
    care: ['Lavage à 30 °C, sans adoucissant', 'Séchage à l’air', 'Un filet de lavage limite le relargage de microfibres'],
    warranty: 'Garantie Ironclad Patagonia et service de réparation (voir conditions de la marque).',
    match: { all: ['patagonia', 'r1'], none: ['sans manche', 'gilet', 'enfant', 'kid', 'legging', 'pantalon', 'bonnet'] },
    offers: [
      { merchant: 'amazon', query: 'Patagonia R1 polaire' },
      { merchant: 'marque', url: 'https://eu.patagonia.com/' },
    ],
  },

  // ── BUREAU ───────────────────────────────────────────────
  {
    slug: 'stylo-plume-lamy-safari',
    name: 'Stylo plume Safari',
    brand: 'Lamy',
    category: 'bureau',
    kind: 'pen',
    since: 1980,
    origin: 'Allemagne',
    price: 25,
    lifespan: 25,
    cheap: { label: 'Stylos jetables (consommation moyenne)', price: 6, lifespan: 1 },
    scores: { materiaux: 7, reparabilite: 9, garantie: 6, intemporalite: 9, usage: 9 },
    verdict: 'La plume se change en trois secondes. Le corps survit à tout.',
    summary:
      "Corps en plastique ABS quasi indestructible, plume en acier remplaçable sans outil et convertisseur pour l'encre en flacon. Le Safari est le stylo plume des écoliers allemands depuis 1980, et il convient parfaitement aux adultes.",
    pros: [
      'Plume interchangeable (EF à B) sans outil',
      'Cartouches ou encre en flacon (convertisseur)',
      'Corps très robuste',
    ],
    cons: ['Prise triangulaire qui ne plaît pas à tout le monde', 'Cartouches au format propriétaire'],
    care: ['Rincer la plume à l’eau tiède à chaque changement d’encre'],
    warranty: 'Garantie fabricant.',
    match: { all: ['lamy', 'safari'], any: ['plume', 'fountain'], none: ['cartouche', 'recharge', 'bille'] },
    offers: [
      { merchant: 'amazon', query: 'Lamy Safari stylo plume' },
      { merchant: 'marque', url: 'https://www.lamy.com/' },
    ],
  },
  {
    slug: 'montre-casio-f91w',
    name: 'Montre digitale F-91W',
    brand: 'Casio',
    category: 'bureau',
    kind: 'watch',
    since: 1989,
    origin: 'Japon (design)',
    price: 20,
    lifespan: 20,
    cheap: { label: 'Montre connectée d’entrée de gamme', price: 60, lifespan: 3 },
    scores: { materiaux: 6, reparabilite: 7, garantie: 5, intemporalite: 10, usage: 10 },
    verdict: "Une pile pour environ sept ans. Une icône pour toujours.",
    summary:
      "Produite depuis 1989 sans changement majeur : chronomètre, alarme, éclairage. Sa pile dure de l'ordre de sept ans, son bracelet se remplace facilement. Le contre-exemple parfait de l'objet connecté à renouveler tous les deux ans.",
    pros: [
      'Autonomie de plusieurs années sur une pile',
      'Bracelet remplaçable',
      'Extrêmement légère',
    ],
    cons: ['Étanchéité limitée aux éclaboussures', 'Éclairage faible'],
    care: ['Faire changer la pile chez un horloger pour préserver le joint'],
    warranty: 'Garantie légale.',
    match: { all: ['casio', 'f-91w'] },
    offers: [
      { merchant: 'amazon', query: 'Casio F-91W' },
      { merchant: 'marque', url: 'https://www.casio.com/' },
    ],
  },

  // ── TECH ─────────────────────────────────────────────────
  {
    slug: 'smartphone-fairphone',
    name: 'Smartphone (dernière génération)',
    brand: 'Fairphone',
    category: 'tech',
    kind: 'phone',
    since: 2013,
    origin: 'Pays-Bas (conception)',
    price: 600,
    lifespan: 8,
    cheap: { label: 'Smartphone milieu de gamme classique', price: 350, lifespan: 3 },
    scores: { materiaux: 7, reparabilite: 10, garantie: 8, intemporalite: 6, usage: 7 },
    verdict: 'Le seul smartphone qu’on répare soi-même avec un tournevis.',
    summary:
      "Batterie, écran, caméras, port USB : chaque module se remplace à la maison avec un tournevis, et les pièces sont vendues sur le site de la marque. Fairphone annonce un suivi logiciel très long et une garantie étendue. Il coûte plus cher à l'achat, mais beaucoup moins par année d'usage.",
    pros: [
      'Modules remplaçables soi-même',
      'Pièces détachées vendues par la marque',
      'Suivi logiciel annoncé sur de nombreuses années',
    ],
    cons: [
      'Photo en retrait par rapport aux flagships',
      'Prix d’achat élevé pour la fiche technique',
    ],
    care: ['Coque de protection recommandée', 'Charger entre 20 et 80 % pour ménager la batterie'],
    warranty: 'Garantie étendue du fabricant (voir conditions selon le pays).',
    match: { all: ['fairphone'], none: ['coque', 'batterie', 'ecran', 'module', 'cable', 'protection'] },
    offers: [
      { merchant: 'amazon', query: 'Fairphone smartphone' },
      { merchant: 'marque', url: 'https://www.fairphone.com/fr' },
    ],
  },
];

// Classement éditorial mis en avant sur l'accueil
export const featured = [
  'poele-fonte-lodge',
  'couteau-opinel-n8',
  'moulin-poivre-peugeot-paris',
  'smartphone-fairphone',
];
