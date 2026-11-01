/*
 * Static content for the /reservation E-Consultation funnel.
 *
 * Ported from the "Qanoune Connect" Lovable export. The demo slot array that
 * came with it is gone — availability now comes from /appointments/availability,
 * and the price from the consultation type, so nothing here states a fact the
 * back end also states.
 */

/**
 * Shown before the offering has loaded, and only then.
 *
 * The figure actually charged is the consultation type's `priceAmount`, read
 * from the API and formatted with the same helper the rest of the booking flow
 * uses. Two places claiming a price is how they end up disagreeing.
 */
export const PRIX_INDICATIF = 29

/**
 * The order is the client's: choose a type, pay, THEN describe the need, THEN
 * choose the time. Payment must be confirmed by the gateway before either of
 * the last two steps unlocks, so they live on their own pages —
 * /rendez-vous/besoin and /rendez-vous/creneau — reached only once the gateway
 * has confirmed.
 */
export const ETAPES = ['Type', 'Paiement', 'Votre besoin', 'Créneau']

/** The steps the wizard itself walks through, before leaving for payment. */
export const WIZARD_STEPS = 2

export type ConsultationType = {
  id: string
  titre: string
  desc: string
}

export const TYPES: ConsultationType[] = [
  {
    id: 'visio',
    titre: 'Visioconférence',
    desc: '30 min en direct avec un conseiller Qanoune',
  },
  {
    id: 'tel',
    titre: 'Appel téléphonique',
    desc: '30 min, rappel au numéro de votre choix',
  },
  {
    id: 'ecrit',
    titre: 'Consultation écrite',
    desc: 'Réponse motivée sous 48 h',
  },
]

/**
 * The platform E-Consultation, as inserted by migration 1786400000000.
 *
 * Selected by id rather than "the first platform offering": prod also carries a
 * free "Orientation 15 min" type, which is a separate service being added later.
 * Picking by position would silently book the wrong one.
 */
export const ECONSULTATION_TYPE_ID = '00000000-0000-4000-8000-00000000e001'

/**
 * Countries whose payment gateway the booking flow cannot complete yet.
 *
 * Empty: Algeria pays in dinars through the checkout Juridilab hosts, and
 * everyone else in euros through Mollie, so every country the funnel offers is
 * now payable.
 *
 * This list mirrors a rule that lives on the back end, and mirrors go stale — it
 * still said Algeria was unpayable after the back end had been switched on, so
 * the funnel refused Algerian clients while the API was happily routing them to
 * SATIM. Kept rather than deleted because a guest has no account id, so
 * /payment-method — which is the authority — cannot be asked before they book;
 * a country that stops being payable belongs here, and the back end refuses it
 * regardless.
 */
export const PAYMENT_UNAVAILABLE_COUNTRIES: string[] = []

export const isPaymentAvailableFor = (pays: string): boolean =>
  !PAYMENT_UNAVAILABLE_COUNTRIES.includes(pays.trim())

export const PAYS_INDICATIFS = [
  { pays: 'Algérie', indicatif: '+213' },
  { pays: 'Maroc', indicatif: '+212' },
  { pays: 'Tunisie', indicatif: '+216' },
  { pays: 'Mauritanie', indicatif: '+222' },
  { pays: 'France', indicatif: '+33' },
  { pays: 'Belgique', indicatif: '+32' },
  { pays: 'Canada', indicatif: '+1' },
]

export const PAYS_LISTE = PAYS_INDICATIFS.map((p) => p.pays)

export function indicatifDe(pays: string) {
  return PAYS_INDICATIFS.find((p) => p.pays === pays)?.indicatif ?? '+213'
}

/*
 * Featured professionals shown under the funnel.
 *
 * Only the fields ProCard actually reads are kept. In the export these were
 * generated from a 20-entry seed array; these are the three the reservation
 * page rendered (seeds 0, 1 and 3 — the first with reservableEnLigne true),
 * with the derived plan / derniereConnexion / telephone / reseaux resolved.
 *
 * Placeholder data — replace with the directory API. The ids are the export's
 * demo slugs, so the /annuaire/<id> links will not resolve until then.
 */
export type FeaturedPro = {
  id: string
  civilite: string
  nom: string
  profession: string
  pays: string
  ville: string
  competences: string[]
  langues: string[]
  verifie: boolean
  experience: number
  /** Only 'suits' reveals the phone number and WhatsApp (Access and Access Plus hide them). */
  plan: 'standard' | 'suits' | 'acces-plus'
  reservableEnLigne: boolean
  derniereConnexion: string
  telephone: string
  reseaux: {
    site?: string
    linkedin?: string
    facebook?: string
    whatsapp?: string
  }
}

export const FEATURED_PROS: FeaturedPro[] = [
  {
    id: 'nabil-sahoui',
    civilite: 'Maître',
    nom: 'Nabil Sahoui',
    profession: 'Avocat',
    pays: 'Algérie',
    ville: 'Alger',
    competences: ['Droit des affaires', 'Droit du travail', 'Recouvrement'],
    langues: ['Français', 'Arabe'],
    verifie: true,
    experience: 14,
    plan: 'standard',
    reservableEnLigne: true,
    derniereConnexion: "aujourd'hui à 08:15",
    telephone: '+213 600000000',
    reseaux: {
      site: 'https://qanoune.com/pro/nabil-sahoui',
      linkedin: 'https://www.linkedin.com/in/nabil-sahoui',
      facebook: 'https://www.facebook.com/nabil-sahoui',
      whatsapp: 'https://wa.me/2130600000',
    },
  },
  {
    id: 'elhamd-oualid',
    civilite: 'Maître',
    nom: 'Elhamd Oualid',
    profession: 'Avocat',
    pays: 'Maroc',
    ville: 'Marrakech',
    competences: ['Droit immobilier', 'Succession', 'Droit de la famille'],
    langues: ['Français', 'Arabe', 'Anglais'],
    verifie: true,
    experience: 9,
    plan: 'suits',
    reservableEnLigne: true,
    derniereConnexion: 'hier à 09:45',
    telephone: '+212 601234567',
    reseaux: {
      site: 'https://qanoune.com/pro/elhamd-oualid',
      linkedin: 'https://www.linkedin.com/in/elhamd-oualid',
    },
  },
  {
    id: 'boudjellal-anissa',
    civilite: 'Maître',
    nom: 'Boudjellal Anissa',
    profession: 'Avocat',
    pays: 'Algérie',
    ville: 'Oran',
    competences: ['Droit civil', 'Droit de la famille', 'Droit pénal'],
    langues: ['Français', 'Arabe', 'Amazigh'],
    verifie: true,
    experience: 7,
    plan: 'standard',
    reservableEnLigne: true,
    derniereConnexion: 'mardi à 11:45',
    telephone: '+213 603703701',
    reseaux: {
      site: 'https://qanoune.com/pro/boudjellal-anissa',
      linkedin: 'https://www.linkedin.com/in/boudjellal-anissa',
      whatsapp: 'https://wa.me/2130600003',
    },
  },
]
