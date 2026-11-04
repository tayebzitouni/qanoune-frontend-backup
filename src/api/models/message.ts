/**
 * A written message from a signed-in person to a professional.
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

/**
 * What the person writes: the subject and the words, nothing else. Who they are
 * (name, e-mail, phone, place) is read from their account by the server, so it is
 * never typed again and never sent from here.
 */
export type MessageDraft = {
  subject: string
  body: string
}

/** What comes back, and what the confirmation screen shows. */
export type MessageReceipt = {
  reference: string
  subject: string
  createdAt: string
}

/** A later turn on a sent message. */
export type SentMessageReply = {
  id: string
  body: string
  authorRole: 'professional' | 'client'
  authorName: string
  createdAt: string
}

/** A message the signed-in person wrote, as their own space lists it. */
export type SentMessage = {
  id: string
  reference: string
  subject: string
  body: string
  createdAt: string
  professional: {
    id: string | null
    name: string
    profession: string | null
  }
  replies?: SentMessageReply[]
}

/** The body length the back end enforces, repeated so the form can say so. */
export const MESSAGE_MIN_LENGTH = 20
export const MESSAGE_MAX_LENGTH = 5000
