import client from '@/axios'

import { BookingError, proxied } from './booking.api'
import { UUID } from './models/common'
import {
  MessageDraft,
  MessageReceipt,
  SentMessage,
  SentMessageReply,
} from './models/message'

/**
 * Writing to a professional.
 *
 * Two ways in: signed in, where the request goes through the booking bridge
 * (src/pages/api/booking), which attaches the session, and the back end reads
 * who is writing from that session — nothing about the sender is sent from
 * here; or as a guest, which needs no account and goes straight to the public
 * back end with the name, address and phone typed into the form, the same
 * bargain a guest booking strikes.
 */

/** A refusal the form can show, rather than a bare network error. */
export class MessageError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'MessageError'
    this.status = status
  }
}

const asMessageError = (error: unknown, fallback: string): MessageError =>
  error instanceof BookingError
    ? new MessageError(error.message || fallback, error.status)
    : new MessageError(fallback, 0)

/** Pull the readable half out of a refusal from the public API (`{ response: { status, data } }`). */
const guestMessageError = (error: unknown, fallback: string): MessageError => {
  const response = (error as { response?: { status: number; data?: unknown } })
    .response
  const data = response?.data
  const direct = data as { fr?: unknown } | null
  if (direct && typeof direct.fr === 'string' && direct.fr) {
    return new MessageError(direct.fr, response?.status ?? 0)
  }
  const raw =
    typeof data === 'string'
      ? data
      : (data as { message?: string } | null)?.message
  if (typeof raw === 'string' && raw) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed.fr || parsed.en) {
        return new MessageError(parsed.fr || parsed.en, response?.status ?? 0)
      }
    } catch {
      if (raw.length < 200) return new MessageError(raw, response?.status ?? 0)
    }
  }
  return new MessageError(fallback, response?.status ?? 0)
}

const MessageAPI = {
  /** Send the message. Resolves with what the confirmation screen shows. */
  send: async (
    professionalId: UUID,
    draft: MessageDraft,
  ): Promise<MessageReceipt> => {
    try {
      return (await proxied('messages', {
        method: 'POST',
        body: JSON.stringify({
          professionalId,
          subject: draft.subject,
          body: draft.body,
        }),
      })) as MessageReceipt
    } catch (error) {
      throw asMessageError(
        error,
        "Votre message n'a pas pu être envoyé. Réessayez dans un instant.",
      )
    }
  },

  /**
   * Write to a cabinet with no account: a name, an address to reply to, the
   * phone if given, and the message. Public — goes straight to the back end.
   */
  sendGuest: async (
    professionalId: UUID,
    guest: {
      firstName: string
      lastName: string
      email: string
      phone?: string
      subject: string
      body: string
      consent: boolean
    },
  ): Promise<MessageReceipt> => {
    try {
      const { data } = await client.post('/messages/guest', {
        professionalId,
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email,
        phoneNumber: guest.phone || undefined,
        subject: guest.subject,
        body: guest.body,
        consent: guest.consent,
      })
      return data as MessageReceipt
    } catch (error) {
      throw guestMessageError(
        error,
        "Votre message n'a pas pu être envoyé. Réessayez dans un instant.",
      )
    }
  },

  /** The messages the signed-in person wrote, newest first. */
  mine: async (): Promise<SentMessage[]> => {
    try {
      const data = (await proxied('messages/mine')) as { list?: SentMessage[] }
      return data.list ?? []
    } catch (error) {
      throw asMessageError(error, 'Vos messages n’ont pas pu être chargés.')
    }
  },

  /** Continue a thread from Mon espace. */
  reply: async (messageId: UUID, body: string): Promise<SentMessageReply> => {
    try {
      const data = (await proxied(`messages/${messageId}/replies`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      })) as { reply?: SentMessageReply }
      if (!data.reply) throw new MessageError('Réponse impossible.', 500)
      return data.reply
    } catch (error) {
      throw asMessageError(error, 'Votre réponse n’a pas pu être envoyée.')
    }
  },
}

export default MessageAPI
