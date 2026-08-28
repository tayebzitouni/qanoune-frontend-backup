import client from '@/axios'

import { UUID } from './models/common'
import { MessageReceipt, MessageDraft } from './models/message'

/**
 * Writing to a professional.
 *
 * Goes straight to the back end rather than through a Next route: the endpoint
 * is public, because writing to a cabinet does not require an account, so there
 * is no session token to attach. Contrast src/pages/api/booking, which exists
 * only to add one.
 */

/** A refusal the form can show, rather than a bare axios error. */
export class MessageError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'MessageError'
    this.status = status
  }
}

/**
 * Pull the readable half out of a back-end error.
 *
 * Errors arrive as a JSON string inside the body — `{"fr": "…", "en": "…"}` —
 * and the French side is what the visitor should see. Same shape as
 * booking.api's reader; the two are deliberately alike.
 */
const messageFrom = (body: unknown, fallback: string): string => {
  const raw =
    typeof body === 'string' ? body : (body as { message?: string })?.message

  if (!raw) return fallback

  try {
    const parsed = JSON.parse(raw)
    return parsed.fr || parsed.en || fallback
  } catch {
    return typeof raw === 'string' && raw.length < 200 ? raw : fallback
  }
}

const MessageAPI = {
  /** Send the message. Resolves with what the confirmation screen shows. */
  send: async (
    professionalId: UUID,
    draft: MessageDraft,
  ): Promise<MessageReceipt> => {
    try {
      const { data } = await client.post<MessageReceipt>('/messages', {
        professionalId,
        subject: draft.subject,
        body: draft.body,
        firstName: draft.firstName,
        lastName: draft.lastName,
        email: draft.email,
        country: draft.country || undefined,
        city: draft.city || undefined,
        // Sent as one string: the back end stores a telephone, not a pair.
        phone: draft.phone
          ? `${draft.dialCode} ${draft.phone}`.trim()
          : undefined,
      })
      return data
    } catch (error) {
      const response = (
        error as { response?: { status?: number; data?: unknown } }
      ).response

      throw new MessageError(
        messageFrom(
          response?.data,
          "Votre message n'a pas pu être envoyé. Réessayez dans un instant.",
        ),
        response?.status ?? 0,
      )
    }
  },
}

export default MessageAPI
