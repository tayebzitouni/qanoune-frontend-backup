/** A partner of the adhesion page, as the public API returns it. */
export interface Partner {
  id: string
  name: string
  /** Short category under the name: "Legaltech", "Assurance"… */
  kind: string | null
  description: string | null
  website: string | null
  /** A path on the site (/img/partners/…) or the address of an uploaded logo. */
  logoUrl: string | null
  /** Draw the logo in black, for a coloured logo that clashes with the page. */
  logoMonochrome: boolean
}

/** What the back-office sees besides: the order and whether it is shown. */
export interface AdminPartner extends Partner {
  rank: number
  isPublished: boolean
}
