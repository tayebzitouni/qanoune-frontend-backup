/*
 * The guides LawAssis points to: public documents from the French administration
 * and the CNIL, each with its own summary and the licence it is published under.
 * They are the design's list, kept as it is; the team's own guides are the
 * articles of /guides. Making this list editable (search and upload) is for later.
 *
 * Summaries are original; the guides themselves remain with their publishers and
 * are opened on their own site. Licence evidence checked 2026-10-07: public
 * availability alone is not permission.
 */

export type LawasisGuide = {
  slug: string
  title: string
  category: string
  countries: string[]
  summary: string
  source: string
  url: string
  licence: string
  /** Where the licence can be checked. */
  proof: string
  image: string
}

const PUBLIC_LICENCE = 'https://www.service-public.fr/P10004'
const CNIL = 'https://lincnil.github.io/Guide-RGPD-du-developpeur/'

const IMAGES = {
  law: '/img/lawassis/law.svg',
  tech: '/img/lawassis/tech.svg',
  business: '/img/lawassis/business.svg',
  personal: '/img/lawassis/personal.svg',
}

export const LAWASIS_GUIDES: LawasisGuide[] = [
  {
    slug: 'rgpd',
    title: 'RGPD : les fondamentaux pour votre activité',
    category: 'Conformité',
    countries: ['France'],
    summary:
      'Données personnelles, consentement, sécurité et droits des utilisateurs : les réflexes à intégrer à vos projets.',
    source: 'CNIL',
    url: CNIL,
    licence: 'Licence Ouverte 2.0',
    proof: CNIL,
    image: IMAGES.tech,
  },
  {
    slug: 'societe',
    title: 'Créer une société : les étapes essentielles',
    category: 'Business',
    countries: ['France'],
    summary:
      "Du choix de la forme juridique à l'immatriculation : préparez votre projet, vos statuts et le dépôt du capital.",
    source: 'Service Public · DILA',
    url: 'https://entreprendre.service-public.gouv.fr/vosdroits/F32886',
    licence: 'Licence Ouverte',
    proof: PUBLIC_LICENCE,
    image: IMAGES.business,
  },
  {
    slug: 'location',
    title: 'Location : résoudre un litige',
    category: 'Droits personnels',
    countries: ['France'],
    summary:
      'Loyers, état des lieux, réparations : identifiez les démarches amiables et les recours adaptés à votre situation.',
    source: 'Service Public · DILA',
    url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31301',
    licence: 'Licence Ouverte',
    proof: PUBLIC_LICENCE,
    image: IMAGES.personal,
  },
  {
    slug: 'justice',
    title: 'Saisir le juge des contentieux de la protection',
    category: 'Droit',
    countries: ['France'],
    summary:
      "Comprenez les démarches devant le juge pour un litige lié à un crédit à la consommation ou un bail d'habitation.",
    source: 'Service Public · DILA',
    url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1783',
    licence: 'Licence Ouverte',
    proof: PUBLIC_LICENCE,
    image: IMAGES.law,
  },
  {
    slug: 'securite',
    title: 'Applications : protéger les données dès la conception',
    category: 'Tech',
    countries: ['France'],
    summary:
      'Accès, protection des informations et bonnes pratiques de développement : le guide de la CNIL pour les équipes numériques.',
    source: 'CNIL',
    url: CNIL,
    licence: 'Licence Ouverte 2.0',
    proof: CNIL,
    image: IMAGES.tech,
  },
]

/** Whether a guide matches what was typed in the search box (accents and case ignored). */
export const matchesGuide = (guide: LawasisGuide, query: string): boolean => {
  const fold = (value: string) =>
    value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const needle = fold(query.trim())
  if (!needle) return true
  return fold(`${guide.title} ${guide.category} ${guide.summary}`).includes(
    needle,
  )
}
