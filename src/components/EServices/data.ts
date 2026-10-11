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
  prixNote: string
  baseline: string
  delai: string
  inclus: string[]
  workflow: [string, string][]
  themes?: [string, string][]
  mention?: string
  engagement?: string
}

export const CONSULTATION: Service = {
  slug: 'e-consultation',
  nom: 'E-Consultation',
  prix: '29 €',
  prixNote: 'Forfait unique par téléconsultation de qualification',
  baseline:
    "Une téléconsultation de qualification avec un juriste de l'équipe Qanoune — pas encore avec un avocat — pour cadrer votre problématique et déclencher votre orientation.",
  delai: 'Créneau sous 24 à 72 h',
  inclus: [
    '30 minutes en visioconférence chiffrée avec un juriste Qanoune',
    'Qualification juridique de votre problématique',
    "Fiche de qualification écrite remise à l'issue de l'entretien",
    'Orientation personnalisée vers un cabinet partenaire',
    'Documents partagés dans un espace sécurisé',
  ],
  workflow: [
    [
      'Prise de créneau',
      "Vous réservez une téléconsultation de qualification avec l'équipe Qanoune.",
    ],
    [
      'Entretien de qualification',
      "Le juriste identifie la matière, le pays compétent, l'urgence et les pièces manquantes.",
    ],
    [
      'Fiche de qualification',
      'Votre dossier est structuré et horodaté dans votre espace.',
    ],
    [
      'Orientation automatique',
      'Le moteur de workflow croise matière, pays, langue, budget et disponibilité.',
    ],
    [
      'Mise en relation cabinet',
      'Un cabinet correspondant à vos critères reçoit votre dossier qualifié.',
    ],
  ],
}

export const ORIENTATION: Service = {
  slug: 'e-orientation',
  nom: 'E-Orientation',
  prix: '0 €',
  prixNote: 'Parcours gratuit · mise en relation qualifiée 29 €',
  baseline:
    'Trouvez le bon cabinet en quelques questions. Notre assistant croise votre matière, votre pays, votre budget et votre disponibilité avec notre annuaire vérifié. Vous recevez les recommandations et les premières réponses sous 48 h.',
  delai: 'Mise en relation sous 48 h',
  inclus: [
    'Parcours conversationnel gratuit pour affiner votre besoin',
    'Matching personnalisé sur matière, pays, langue, budget et disponibilité',
    'Jusqu’à 3 professionnels confirmés et vérifiés recommandés',
    'Transmission de votre dossier qualifié aux cabinets sélectionnés',
    'Réponses et coordonnées envoyées par e-mail sous 48 h',
  ],
  workflow: [
    [
      'Vous décrivez votre besoin',
      'Quelques questions courtes sur votre problème, votre lieu et votre budget.',
    ],
    [
      'Nous croisons les critères',
      'Matière, pays, type de professionnel, langue, budget et disponibilité.',
    ],
    [
      'Vous recevez des recommandations',
      'Une sélection de cabinets pertinents, classés par score de correspondance.',
    ],
    [
      'Mise en relation qualifiée',
      'Votre dossier est transmis aux cabinets. Ils vous contactent directement sous 48 h.',
    ],
  ],
}

export const CONTRACTEK: Service = {
  slug: 'contractek',
  nom: 'Contratèque',
  prix: 'dès 19 €',
  prixNote: 'par modèle — inclus dans les abonnements',
  baseline:
    'La bibliothèque de modèles contractuels Qanoune : documents personnalisables, audit et relecture par un juriste.',
  delai: 'Document généré immédiatement',
  inclus: [
    'Modèles conformes aux droits algérien, tunisien, marocain et français',
    'Personnalisation guidée par formulaire',
    'Export PDF et Word, versions bilingues français/arabe',
    'Option audit et relecture par un juriste (48 h)',
    'Historique et archivage de vos versions',
  ],
  workflow: [
    [
      'Choix du modèle',
      'Vous sélectionnez le contrat dans le catalogue par pays et par matière.',
    ],
    ['Personnalisation guidée', 'Un formulaire remplit les clauses variables.'],
    ['Génération du document', 'Export PDF/Word immédiat.'],
    [
      'Audit et relecture',
      'Option : un juriste annote et sécurise vos clauses sous 48 h.',
    ],
  ],
}

export const AIDE: Service = {
  slug: 'aide-juridictionnelle',
  nom: "L'aide juridictionnelle",
  prix: 'gratuite',
  prixNote: 'Sous conditions de ressources',
  baseline:
    "Nous vous aidons à constituer votre dossier d'aide juridictionnelle et à faire valoir vos droits.",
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
    ['Dépôt', 'Transmission au bureau compétent de votre pays.'],
    ['Suivi', 'Information jusqu’à la désignation du professionnel.'],
  ],
}

/** Order matters: the comparison table columns follow this array. */
export const ABONNEMENTS: Service[] = [
  {
    slug: 'secretariat-particulier',
    nom: 'Particulier',
    prix: '250 €',
    prixNote: 'par an',
    baseline:
      "Une assistance juridique continue pour votre foyer, avec un crédit de consultations connu d'avance.",
    delai: '10 e-Consult de 30 mn activables dans l’année',
    mention: 'Un crédit de 10 e-Consult de 30 mn, thématiques diverses.',
    themes: [
      [
        'Statut personnel',
        "Mariage, divorce, filiation, successions et actes d'état civil.",
      ],
      [
        'Droit social',
        'Contrat de travail, licenciement, litiges employeur et protection sociale.',
      ],
      [
        'Droit des Étrangers & Immigration',
        'Titres de séjour, regroupement familial, naturalisation et recours.',
      ],
    ],
    inclus: [],
    workflow: [],
  },
  {
    slug: 'secretariat-tpe-pme',
    nom: 'Entreprises PME – PMI',
    prix: 'à partir de 350 €',
    prixNote: 'par mois',
    engagement: '12 mois',
    baseline:
      'Un service de secrétariat juridique externalisé complet pour piloter vos formalités administratives, sociales et contractuelles.',
    delai: 'Réponse garantie sous 4 h ouvrées',
    themes: [
      [
        'Information sur la création de société et structuration financière',
        'Montage juridique, augmentation de capital, financement et relations associés.',
      ],
      [
        'Création et montage de dossier',
        'Assemblées, dépôts, modifications statutaires et dossiers administratifs complets.',
      ],
      [
        'Litiges et contentieux',
        'Précontentieux, mises en demeure, recouvrement et orientation vers un avocat du réseau.',
      ],
    ],
    inclus: [],
    workflow: [],
  },
  {
    slug: 'secretariat-startup',
    nom: 'Start-up',
    prix: 'à partir de 250 €',
    prixNote: 'par mois',
    engagement: '12 mois',
    baseline:
      'Externalisez la gestion de vos formalités juridiques et administratives pendant votre phase d’amorçage.',
    delai: 'Juriste dédié sous 24 h',
    themes: [
      [
        'Informations sur la création de la structure juridique',
        "Choix de la forme sociale, statuts, pacte d'associés et formalités de constitution.",
      ],
      [
        'Gestion et conformité juridique / NTIC',
        'CGU/CGV, RGPD et données personnelles, propriété intellectuelle et contrats tech.',
      ],
    ],
    inclus: [],
    workflow: [],
  },
]

/**
 * Whether the subscription comparison table is shown.
 *
 * Masked for now. The rows below are the export's mockup copy — "réponse sous
 * 4 h", "12 consultations par an", "reporting trimestriel" — and each one is a
 * commitment to a service level. They are not confirmed, and a comparison table
 * reads as a contract in a way that the cards above it do not.
 *
 * COMPARATIF is kept rather than deleted so re-enabling is this one flag once the
 * figures are settled. The three subscription cards are unaffected.
 */
export const SHOW_COMPARISON_TABLE = false

/** [label, particulier, tpe-pme, startup] — column order matches ABONNEMENTS. */
export const COMPARATIF: [string, string, string, string][] = [
  [
    'Messagerie H24 avec un juriste externalisé',
    '—',
    'Oui, réponse sous 4 h',
    'Oui',
  ],
  [
    'Formalités juridiques et administratives',
    'Démarches du foyer',
    'Complètes, y compris AG et dépôts',
    'Constitution et vie sociale',
  ],
  [
    'Accès Contratèque',
    'Catalogue particulier à tarif préférentiel',
    'Illimité + clauses sur mesure',
    'Modèles startup personnalisés',
  ],
  [
    'Audit et relecture de contrats',
    'Tarif préférentiel',
    'Illimités',
    '2 par an',
  ],
  [
    'Consultations avec le juriste',
    '10 e-Consult de 30 mn par an',
    '12 par an',
    '4 par an',
  ],
  ['Suivi social et RH', '—', 'Complet', 'Contrats de travail'],
  ['Reporting', '—', 'Reporting trimestriel', 'Point semestriel'],
  ['Engagement', 'Annuel', 'Annuel', 'Annuel'],
]

export const FAQ: [string, string][] = [
  [
    "L'E-Consultation, c'est un rendez-vous avec un avocat ?",
    "Non. C'est une téléconsultation de qualification avec un juriste de l'équipe Qanoune. Son rôle est de comprendre et de qualifier votre problématique, puis de déclencher le workflow d'orientation vers le cabinet compétent. La consultation avec l'avocat ou le notaire vient ensuite.",
  ],
  [
    'Quelle différence entre E-Consultation et E-Orientation ?',
    "L'E-Consultation est un entretien humain de qualification (visio, dès 0 €). L'E-Orientation est un service de matching : un chatbot vous interroge, croise vos données avec l'annuaire et vous propose les cabinets les plus pertinents ; le forfait de 29 € débloque la mise en relation qualifiée.",
  ],
  [
    'Que couvre le secrétariat juridique externalisé ?',
    "L'externalisation de vos formalités administratives et juridiques : constitution et vie sociale de la société, dépôts, assemblées, contrats de travail, contrats commerciaux. Chaque forfait inclut une messagerie H24 avec un juriste externalisé, un accès Contratèque et des créneaux de téléconsultation.",
  ],
  [
    'Peut-on payer en monnaie locale ?',
    'Oui. Les tarifs sont affichés en euros et convertis à titre indicatif en dinar algérien, dinar tunisien et dirham marocain ; le paiement en monnaie locale est proposé au moment du règlement.',
  ],
  [
    'Mes échanges sont-ils confidentiels ?',
    'Toutes les visioconférences sont chiffrées et les documents transitent par un espace sécurisé. Les professionnels sont tenus au secret professionnel.',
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
