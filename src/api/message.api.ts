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
 * It needs an account: the request goes through the booking bridge
 * (src/pages/api/booking), which attaches the session, and the back end reads who
 * is writing from that session. Nothing about the sender is sent from here.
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
