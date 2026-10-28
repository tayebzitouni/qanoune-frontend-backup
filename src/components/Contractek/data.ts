import { Product } from '@/api/models/product'

export type ContractModel = {
  id?: string
  slug: string
  title: string
  summary: string
  category: string
  countries: string[]
  languages: string[]
  price: number
}

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/**
 * Admin products are the source of truth. A child feature may use a category
 * such as "Contractek: Travail"; the readable part becomes the filter label.
 * The historical catalogue below remains only as an offline/local fallback.
 */
export const contractModelsFromProduct = (
  product?: Product,
): ContractModel[] => {
  if (!product?.features?.length) return CONTRACT_MODELS

  return product.features.map((feature) => ({
    id: feature.id,
    slug: feature.slug || slugify(feature.displayName),
    title: feature.displayName,
    summary:
      feature.description ||
      feature.subtitle ||
      'Document personnalisable selon les informations de votre dossier.',
    category: (feature.category || 'Particulier').replace(
      /^contrat(?:è|e)que\s*:\s*/i,
      '',
    ),
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France', 'Belgique'],
    languages: ['Français', 'Arabe'],
    price: feature.price || product.price,
  }))
}

/** The dinar price shown beside a model: 3 500 DZD for 29 €, else the euro price at 150. */
export const contractDzdPrice = (price: number): number =>
  price === 29 ? 3500 : Math.round((price * 150) / 10) * 10

/** "Français" -> "FR", "Arabe" -> "AR". */
export const contractLanguageCode = (language: string): string => {
  const normalized = language.toLowerCase()
  if (normalized.startsWith('fr')) return 'FR'
  if (normalized.startsWith('ar')) return 'AR'
  if (normalized.startsWith('en') || normalized.startsWith('ang')) return 'EN'
  return language
}

export const CONTRACT_MODELS: ContractModel[] = [
  {
    slug: 'accord-confidentialite-nda',
    title: 'Accord de confidentialité (NDA)',
    summary:
      'Protégez vos informations sensibles avant une négociation ou un partenariat.',
    category: 'Entreprise',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France'],
    languages: ['Français', 'Arabe'],
    price: 19,
  },
  {
    slug: 'contrat-prestation-services',
    title: 'Contrat de prestation de services',
    summary:
      'Cadrez la mission, les délais, la rémunération et les responsabilités.',
    category: 'Entreprise',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France'],
    languages: ['Français', 'Arabe'],
    price: 29,
  },
  {
    slug: 'statuts-sarl',
    title: 'Statuts de SARL',
    summary:
      'Un modèle structuré pour créer une société à responsabilité limitée.',
    category: 'Entreprise',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France'],
    languages: ['Français', 'Arabe'],
    price: 49,
  },
  {
    slug: 'contrat-travail-cdi',
    title: 'Contrat de travail CDI',
    summary:
      'Formalisez une embauche avec les clauses essentielles adaptées au pays.',
    category: 'Travail',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France'],
    languages: ['Français', 'Arabe'],
    price: 29,
  },
  {
    slug: 'bail-habitation',
    title: 'Bail d’habitation',
    summary:
      'Sécurisez la location d’un logement et les obligations des parties.',
    category: 'Immobilier',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France'],
    languages: ['Français', 'Arabe'],
    price: 19,
  },
  {
    slug: 'bail-commercial',
    title: 'Bail commercial',
    summary:
      'Encadrez la location de locaux destinés à une activité professionnelle.',
    category: 'Immobilier',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France'],
    languages: ['Français'],
    price: 39,
  },
  {
    slug: 'reconnaissance-dette',
    title: 'Reconnaissance de dette',
    summary:
      'Conservez une preuve claire du montant, des échéances et du remboursement.',
    category: 'Particulier',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France', 'Belgique'],
    languages: ['Français', 'Arabe'],
    price: 19,
  },
  {
    slug: 'procuration-generale',
    title: 'Procuration générale',
    summary:
      'Autorisez une personne de confiance à agir pour des démarches définies.',
    category: 'Particulier',
    countries: ['Algérie', 'Maroc', 'Tunisie', 'France', 'Belgique'],
    languages: ['Français', 'Arabe'],
    price: 19,
  },
]
