/*
 * The Google Meet link of a webinar, as the back-office reads it.
 *
 * The server makes the link itself the first time a registration is confirmed. When
 * Google cannot, it keeps why, tells the administrators, and the team pastes a link
 * by hand. These are the pure parts: what a link may look like, and when to warn.
 */

export type MeetState = {
  link: string | null
  /** Why the server could not make it, when it tried and failed. */
  error: string | null
  errorAt: string | null
  /** No link, with people already registered. */
  missing: boolean
  /** The team has to act (a failure, or registered people without a link). */
  attention: boolean
}

/** The same rule as the server: only a genuine Meet address is kept and mailed. */
const MEET_ADDRESS = /^https:\/\/meet\.google\.com\/[a-z0-9-]+$/i

export const isMeetLink = (value: string): boolean =>
  MEET_ADDRESS.test(value.trim())

/** What to tell the person who typed something that is not a Meet link. */
export const meetLinkProblem = (value: string): string | null => {
  const text = value.trim()
  if (!text) return 'Collez le lien de la réunion Google Meet.'
  if (isMeetLink(text)) return null
  return 'Le lien doit ressembler à https://meet.google.com/abc-defg-hij.'
}

/** The webinars that need a link from the team, in list order. */
export const needingMeetLink = <
  T extends { id: string; title: string; meet?: MeetState | null },
>(
  items: T[],
): T[] => items.filter((item) => item.meet?.attention === true)

/** The headline of the warning on one webinar. */
export const meetHeadline = (meet: MeetState): string =>
  meet.error
    ? 'Le lien Google Meet n’a pas pu être généré automatiquement.'
    : 'Cet événement n’a pas de lien Google Meet.'

/** What it means for the people registered, in the team's words. */
export const meetConsequence = (meet: MeetState): string =>
  meet.missing
    ? 'Les inscrits confirmés n’ont pas reçu de lien de connexion. Ajoutez-le ci-dessous : il leur sera envoyé par e-mail.'
    : 'Les prochains inscrits n’auront pas de lien de connexion tant qu’un lien n’est pas ajouté ci-dessous.'

export const dateTimeLabel = (iso: string): string =>
  new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Algiers',
  })

/** "3 inscrits ont reçu le lien par e-mail." */
export const mailedLabel = (count: number): string => {
  if (count <= 0) return 'Lien enregistré.'
  return `Lien enregistré. ${count} inscrit${
    count > 1 ? 's ont' : ' a'
  } reçu le lien par e-mail.`
}
