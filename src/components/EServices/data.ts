/*
 * Content for the /service (E-services) page.
 *
 * Ported verbatim from the "Qanoune Connect" Lovable export
 * (src/data/qanoune.ts, the `services` array) — only the seven services this
 * page renders are kept, and only the fields it reads.
 *
 * This is static marketing copy, not API data. The page it replaced pulled
 * products from api.getProducts(); see the note in src/pages/service.tsx about
 * putting that back once the catalogue carries this richer shape.
 */

export type Service = {
  slug: string
  nom: string
  prix: string
  /** The same price in dinars, shown beside the euro one in the same style. */
  prixLocal?: string
  /** What the price covers ("forfait unique par téléconsultation"); no amount in it. */
  prixNote: string
  baseline: string
  delai: string
  inclus: string[]
  workflow: [string, string][]
  themes?: [string, string][]
  mention?: string
  engagement?: string
  /** Pill above the name on a service card. */
  eyebrow?: string
}

export const CONSULTATION: Service = {
  slug: 'e-consultation',
  nom: 'E-Consultation',
  eyebrow: "Qualification avec l'équipe Qanoune",
  prix: '29 €',
  prixLocal: '3 500 DZD',
  prixNote: 'forfait unique par téléconsultation',
  baseline:
    "Une téléconsultation avec un conseiller de l'équipe Qanoune pour qualifier votre problématique, faciliter votre orientation vers le professionnel le mieux adapté et éviter de perdre du temps avec le mauvais interlocuteur.",
  delai: 'Créneau sous 24 à 72 h',
  inclus: [
    '30 minutes en visioconférence chiffrée avec un conseiller Qanoune',
    "Qualification de votre problématique afin de faciliter l'orientation vers le professionnel le mieux adapté",
    'Synthèse écrite de votre besoin envoyée par e-mail',
    "Possibilité d'orientation de votre besoin qualifié vers le cabinet ou le professionnel le plus adapté",
  ],
  workflow: [],
}

export const ORIENTATION: Service = {
  slug: 'e-orientation',
  nom: 'E-Orientation',
  eyebrow: 'Mise en relation « Suits »',
  prix: '15 €',
  prixLocal: '2 000 DZD',
  prixNote: 'paiement unique',
  baseline:
    'Trouvez le bon cabinet en quelques questions. Notre assistant croise votre matière, votre pays, votre langue, votre budget et votre disponibilité avec notre annuaire vérifié. Le service complet coûte 15 € et donne accès aux coordonnées des trois profils retenus.',
  delai: 'Matching immédiat · mise en relation qualifiée à 15 €',
  inclus: [
    "Qualification guidée de votre besoin avec l'assistant Qanoune",
    'Matching algorithmique sur matière, pays, langue, budget et disponibilité',
    'Trois profils vérifiés retenus pour votre besoin',
    'Vue complète des trois profils avec e-mail et téléphone',
  ],
  workflow: [],
}

export const CONTRACTEK: Service = {
  slug: 'contractek',
  nom: 'Contratèque',
  eyebrow: 'Modèles de contrats',
  prix: '19 €',
  prixLocal: '2 850 DZD',
  prixNote: 'à partir de, par modèle',
  baseline:
    'La bibliothèque de modèles contractuels Qanoune : documents personnalisables, audit et relecture par un conseiller.',
  delai: 'Document généré immédiatement',
  inclus: [
    'Modèles conformes aux droits algérien, tunisien, marocain et français',
    'Personnalisation guidée par formulaire',
    'Export PDF et Word, versions bilingues français/arabe',
    'Option audit et relecture par un conseiller (48 h)',
  ],
  workflow: [],
}

export const AIDE: Service = {
  slug: 'aide-juridictionnelle',
  nom: "L'aide juridictionnelle",
  prix: 'gratuite',
  prixNote: 'Sous conditions de ressources',
  baseline:
    "En France uniquement, nous vous aidons à constituer votre dossier d'aide juridictionnelle et à trouver un avocat qui accepte ces dossiers.",
  delai: 'Instruction sous 5 jours',
  inclus: [
    'Vérification de votre éligibilité',
    'Constitution du dossier complet',
    'Dépôt auprès du bureau compétent',
    'Suivi jusqu’à la désignation du professionnel',
  ],
  workflow: [
    [
      "Test d'éligibilité",
      'Quelques questions sur votre situation et vos ressources.',
    ],
    ['Constitution du dossier', 'Liste des pièces et aide au remplissage.'],
    [
      'Dépôt',
      "Transmission au bureau d'aide juridictionnelle compétent en France.",
    ],
    ['Suivi', 'Information jusqu’à la désignation du professionnel.'],
  ],
}

export type Forfait = {
  slug: string
  nom: string
  cible: string
  /** Prefix the price with « à partir de ». */
  from?: boolean
  prix: string
  prixLocal: string
  periode: string
  accroche: string
  inclus: string[]
  cta: string
  mention?: string
  engagement?: string
  /**
   * Whether the plan can be bought today through the real ordering funnel.
   * Only Qanoune Perso can: the others are announced as « bientôt disponible »
   * (the API refuses them too, see api/comingSoon).
   */
  available: boolean
}

/** Forfaits particuliers et entreprises, as in the current Qanoune Connect design. */
export const FORFAITS: Forfait[] = [
  {
    slug: 'perso',
    nom: 'Qanoune Perso',
    cible: 'Particuliers et proches',
    prix: '250 €',
    prixLocal: '37 500 DZD',
    periode: 'par an',
    accroche: "Votre accompagnement juridique toute l'année",
    inclus: [
      "10 e-Consultations de 30 minutes, activables dans l'année",
      "Crédits utilisables pour vous ou pour l'un de vos proches",
      'Dashboard personnel pour suivre vos crédits, demandes et rendez-vous',
      'Réservation directe des consultations depuis votre espace',
      'Messagerie directe et sécurisée',
      'Suivi personnalisé de vos demandes',
      'Historique de vos consultations',
      "Possibilité d'ajouter des crédits à tout moment",
      'Consultations supplémentaires à tarif préférentiel',
      'Orientation vers le professionnel adapté à votre situation',
    ],
    cta: 'Choisir Qanoune Perso',
    mention:
      '10 crédits de consultations de 30 mn, sur les sujets de votre choix.',
    available: true,
  },
  {
    slug: 'start',
    nom: 'Qanoune Start',
    cible: 'Indépendants, startups et microentreprises',
    from: true,
    prix: '250 €',
    prixLocal: '37 500 DZD',
    periode: 'par mois',
    accroche: 'Sécurisez chaque étape de votre activité',
    inclus: [
      '4 téléconsultations de 30 minutes par mois avec votre conseiller',
      'Messagerie H24 avec votre conseiller',
      '2 audits ou relectures de contrats par mois',
      'Accès à quelques modèles de contrats seulement',
      'Dashboard professionnel pour piloter vos demandes juridiques',
      'Réservation directe des consultations en ligne',
      'Diagnostic initial de votre activité',
      'Centralisation de vos contrats et documents',
      'Accès aux guides et checklists essentiels',
      'Identification des contrats adaptés à votre activité',
    ],
    cta: 'Choisir Qanoune Start',
    engagement: '12 mois',
    available: false,
  },
  {
    slug: 'business',
    nom: 'Qanoune Business',
    cible: 'TPE, PME et PMI',
    from: true,
    prix: '350 €',
    prixLocal: '52 500 DZD',
    periode: 'par mois',
    accroche: 'Pilotez vos contrats, risques et échéances',
    inclus: [
      'Messagerie H24 avec un conseiller de l’équipe Qanoune',
      'Gestion complète des formalités juridiques annuelles (AG, dépôts, modifications statutaires)',
      'Accès Contratèque illimité : modèles personnalisés et clauses négociées',
      'Audit et relecture illimités de vos contrats commerciaux',
      '12 créneaux de téléconsultation par an avec votre conseiller',
      'Suivi social : contrats de travail, ruptures, procédures disciplinaires',
      'Reporting trimestriel de conformité',
    ],
    cta: 'Choisir Qanoune Business',
    engagement: '12 mois',
    available: false,
  },
]

export const FAQ: [string, string][] = [
  [
    "L'E-Consultation, c'est un rendez-vous avec un avocat ?",
    "Non. C'est une téléconsultation de qualification avec un juriste de l'équipe Qanoune. Son rôle est de comprendre et de qualifier votre problématique, puis de déclencher le workflow d'orientation vers le cabinet compétent. La consultation avec l'avocat ou le notaire vient ensuite.",
  ],
  [
    'Quelle différence entre E-Consultation et E-Orientation ?',
    `L'E-Consultation est un entretien humain de qualification à ${CONSULTATION.prix} (${CONSULTATION.prixLocal} depuis l'Algérie). L'E-Orientation est un service de matching à ${ORIENTATION.prix} (${ORIENTATION.prixLocal}) : un assistant vous interroge, croise vos données avec l'annuaire et vous propose les cabinets les plus pertinents.`,
  ],
  [
    'Que couvre le secrétariat juridique externalisé ?',
    "C'est l'offre des forfaits Qanoune Start et Qanoune Business : l'externalisation de vos formalités administratives et juridiques (constitution et vie sociale de la société, dépôts, assemblées, contrats de travail, contrats commerciaux), avec une messagerie H24, un accès à la Contratèque et des créneaux de téléconsultation. Ces forfaits sont annoncés « bientôt disponible » : ils ne peuvent pas encore être souscrits. Seul Qanoune Perso peut l'être aujourd'hui.",
  ],
  [
    'Peut-on payer en monnaie locale ?',
    "Depuis l'Algérie, oui : le paiement se fait en dinars algériens par carte CIB ou Edahabia (SATIM). Depuis la Tunisie, le Maroc, la France, la Belgique et tout autre pays, le paiement se fait en euros par carte bancaire (Mollie) et les montants sont affichés en euros.",
  ],
  [
    'Mes échanges sont-ils confidentiels ?',
    'Les visioconférences se déroulent sur Google Meet, dont les échanges sont chiffrés, et les documents que vous joignez à votre demande transitent par un espace sécurisé. Les professionnels sont tenus au secret professionnel.',
  ],
]

export const PAYS_COUVERTS = [
  'Algérie',
  'Tunisie',
  'Maroc',
  'France',
  'Belgique',
]

/**
 * Where the CTAs go.
 *
 * The export pointed at /orientation, /contractek and /e-services/$slug, none
 * of which exist here. /offre-de-service is the real ordering funnel (MultiStep
 * + Stripe), so every "buy this" CTA lands there; the E-Consultation CTA goes
 * to the migrated /reservation funnel. Repoint these once those pages land.
 *
 * /offre-de-service accepts ?plan=<slug>, matched against the API product slug
 * — not these marketing slugs — so no plan is pre-selected on purpose.
 */
export const ORDER_URL = '/offre-de-service'
export const RESERVATION_URL = '/reservation'
