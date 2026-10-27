/**
 * The social networks a cabinet can link from its profile, in the order the
 * "Présence digitale" card lists them. The keys are the ones the back end stores.
 */
export const SOCIAL_NETWORKS = [
  'twitter',
  'linkedin',
  'facebook',
  'instagram',
  'tiktok',
  'youtube',
] as const

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]

export type SocialLinks = Partial<Record<SocialNetwork, string>>

export const SOCIAL_LABELS: Record<SocialNetwork, string> = {
  twitter: 'Twitter / X',
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
}

export const SOCIAL_PLACEHOLDERS: Record<SocialNetwork, string> = {
  twitter: 'https://x.com/votre-compte',
  linkedin: 'https://www.linkedin.com/in/votre-profil',
  facebook: 'https://www.facebook.com/votre-page',
  instagram: 'https://www.instagram.com/votre-compte',
  tiktok: 'https://www.tiktok.com/@votre-compte',
  youtube: 'https://www.youtube.com/@votre-chaine',
}
