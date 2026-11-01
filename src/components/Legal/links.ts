/**
 * The legal documents of the site and where each one lives.
 *
 * One list so the footer, the sign-up and booking consent lines and the
 * "documents" strip under each page can never disagree about a route. The
 * slugs are the ones the back end stores them under (legal_document.slug).
 */

export type LegalSlug =
  | 'cgu'
  | 'cgv'
  | 'confidentialite'
  | 'cookies'
  | 'charte-pro'
  | 'mentions-legales'

const CORE: string[] = [
  'cgu',
  'cgv',
  'confidentialite',
  'cookies',
  'charte-pro',
  'mentions-legales',
]

export const isCoreLegal = (slug: string): boolean => CORE.includes(slug)

/** The six core documents live at the root; the ones the team adds under /legal. */
export const legalHref = (slug: string): string =>
  isCoreLegal(slug) ? `/${slug}` : `/legal/${slug}`

export const LEGAL_LABELS: Record<LegalSlug, string> = {
  cgu: 'CGU',
  cgv: 'CGV',
  confidentialite: 'Politique de confidentialité',
  cookies: 'Politique de cookies',
  'charte-pro': 'Charte professionnelle',
  'mentions-legales': 'Mentions légales',
}

/** The strip under every legal page, in the same order as Lovable. */
export const LEGAL_RELATED: { href: string; label: string }[] = (
  [
    'cgu',
    'cgv',
    'confidentialite',
    'cookies',
    'charte-pro',
    'mentions-legales',
  ] as LegalSlug[]
).map((slug) => ({ href: legalHref(slug), label: LEGAL_LABELS[slug] }))

/** The footer line (short labels). "Gérer les cookies" is a button, added by the footer. */
export const LEGAL_FOOTER_LINKS: { href: string; label: string }[] = [
  { href: legalHref('cgu'), label: 'CGU' },
  { href: legalHref('cgv'), label: 'CGV' },
  { href: legalHref('confidentialite'), label: 'Confidentialité' },
  { href: legalHref('charte-pro'), label: 'Charte pro' },
  { href: legalHref('mentions-legales'), label: 'Mentions légales' },
  { href: legalHref('cookies'), label: 'Politique de cookies' },
]
