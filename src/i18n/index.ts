/*
 * Translated strings for the front end.
 *
 * Modelled on the back end's src/shared/translations — a flat key-to-string map
 * per locale — so both sides of the project name their copy the same way.
 *
 * SCOPE. This is not site-wide internationalisation. Practically every string on
 * the site is still French written inline in JSX; see frontend issue #17
 * ("Utiliser un système de traductions pour le texte statique") and backend #86
 * ("Gestion multi-langue"). What this gives is a place for new copy to live so it
 * does not have to be hunted down later.
 *
 * LOCALE SELECTION. There is nothing to select one with yet: next.config.cjs has
 * no `i18n` block, so there is no locale routing and no `router.locale`, and the
 * site has no language switcher. `resolveLocale` therefore falls back to French,
 * which is what the site serves today. Wiring a real source — Next's built-in
 * i18n routing, an Accept-Language read, or a switcher — is its own decision.
 */

export const LOCALES = ['fr', 'en', 'ar'] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'fr'

const fr = {
  coming_soon: 'Bientôt disponible',
  coming_soon_note: 'Ce service sera ouvert prochainement.',
  topbar_contact: 'Contactez-nous pour plus d’information',
  topbar_whatsapp: 'WhatsApp',
  nav_my_appointments: 'Mes rendez-vous',
  nav_my_space: 'Mon espace',
  nav_sign_out: 'Déconnexion',
  nav_signed_in_as: 'Connecté en tant que',
  nav_account_menu: 'Menu du compte',
}

/** Keys are checked against the French map, so a missing one is a type error. */
type Messages = Record<keyof typeof fr, string>

const en: Messages = {
  coming_soon: 'Coming soon',
  coming_soon_note: 'This service will open shortly.',
  topbar_contact: 'Contact us for more information',
  topbar_whatsapp: 'WhatsApp',
  nav_my_appointments: 'My appointments',
  nav_my_space: 'My space',
  nav_sign_out: 'Sign out',
  nav_signed_in_as: 'Signed in as',
  nav_account_menu: 'Account menu',
}

const ar: Messages = {
  coming_soon: 'قريباً',
  coming_soon_note: 'ستُتاح هذه الخدمة قريباً.',
  topbar_contact: 'اتصل بنا لمزيد من المعلومات',
  topbar_whatsapp: 'واتساب',
  nav_my_appointments: 'مواعيدي',
  nav_my_space: 'مساحتي',
  nav_sign_out: 'تسجيل الخروج',
  nav_signed_in_as: 'متصل بصفة',
  nav_account_menu: 'قائمة الحساب',
}

const MESSAGES: Record<Locale, Messages> = { fr, en, ar }

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value)

/**
 * The locale to render in.
 *
 * Takes whatever the caller can offer — today nothing does, so this answers
 * French. Kept as a function rather than a constant so that adding a real source
 * later is a change here and nowhere else.
 */
export const resolveLocale = (candidate?: string | null): Locale =>
  isLocale(candidate) ? candidate : DEFAULT_LOCALE

/** A translated string, falling back to French rather than to the key. */
export const t = (key: keyof Messages, locale?: string | null): string => {
  const resolved = resolveLocale(locale)
  return MESSAGES[resolved][key] ?? MESSAGES[DEFAULT_LOCALE][key]
}

export default t
