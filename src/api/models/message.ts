/**
 * A written message from a visitor to a professional.
 *
 * The subjects are a closed list, matching MESSAGE_SUBJECTS in the back end's
 * sendMessage.dto — the professional sorts their inbox by them, so free text
 * would defeat the point. Keep the two lists in step.
 */
export const MESSAGE_SUBJECTS = [
  'Première prise de contact',
  'Demande de rendez-vous',
  'Demande de devis',
  'Question sur un dossier en cours',
  'Autre',
] as const

export type MessageSubject = (typeof MESSAGE_SUBJECTS)[number]

/** The form's state. `dialCode` is joined onto `phone` before it is sent. */
export type MessageDraft = {
  subject: string
  body: string
  firstName: string
  lastName: string
  email: string
  country: string
  city: string
  dialCode: string
  phone: string
}

/** What comes back, and what the confirmation screen shows. */
export type MessageReceipt = {
  reference: string
  subject: string
  createdAt: string
}

/** The body length the back end enforces, repeated so the form can say so. */
export const MESSAGE_MIN_LENGTH = 20
export const MESSAGE_MAX_LENGTH = 5000
