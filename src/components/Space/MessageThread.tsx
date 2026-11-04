import React, { useState } from 'react'

import { Button, cx } from '@/components/Lv/ui'
import { frenchDateTime } from '@/components/Space/format'

export type ThreadReply = {
  id: string
  body: string
  authorRole: 'professional' | 'client'
  authorName: string
  createdAt: string
}

type Props = {
  /** Opening message body already shown above; thread starts with replies. */
  replies: ThreadReply[]
  /** Which side the signed-in person is writing as. */
  selfRole: 'professional' | 'client'
  sending?: boolean
  error?: string
  onSend: (body: string) => Promise<void> | void
}

/**
 * In-app conversation under an annuaire message: previous replies, then a
 * composer. Replaces the old mailto « Répondre ».
 */
const MessageThread = ({
  replies,
  selfRole,
  sending = false,
  error = '',
  onSend,
}: Props) => {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const body = draft.trim()
    if (!body || sending) return
    await onSend(body)
    setDraft('')
  }

  return (
    <div className='mt-3 space-y-3'>
      {replies.length > 0 && (
        <ul className='space-y-2 rounded-xl bg-primary-soft/60 p-3'>
          {replies.map((reply) => {
            const mine = reply.authorRole === selfRole
            return (
              <li
                key={reply.id}
                className={cx(
                  'rounded-xl px-3 py-2 text-sm',
                  mine
                    ? 'ml-6 bg-primary text-primary-foreground'
                    : 'mr-6 bg-card text-primary-deep shadow-card',
                )}
              >
                <p className='text-[0.7rem] opacity-80'>
                  {reply.authorName ||
                    (reply.authorRole === 'professional'
                      ? 'Cabinet'
                      : 'Client')}{' '}
                  · {frenchDateTime(reply.createdAt)}
                </p>
                <p className='mt-1 whitespace-pre-wrap break-words'>
                  {reply.body}
                </p>
              </li>
            )
          })}
        </ul>
      )}

      {!open ? (
        <button
          type='button'
          className='text-sm font-medium text-primary hover:underline'
          onClick={() => setOpen(true)}
        >
          Répondre
        </button>
      ) : (
        <form onSubmit={submit} className='space-y-2'>
          <label className='sr-only' htmlFor={`reply-${selfRole}`}>
            Votre réponse
          </label>
          <textarea
            id={`reply-${selfRole}`}
            className='min-h-[96px] w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-primary-deep outline-none focus:border-primary'
            placeholder='Écrivez votre réponse…'
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={5000}
            required
          />
          {error && (
            <p className='text-xs text-red-600' role='alert'>
              {error}
            </p>
          )}
          <div className='flex flex-wrap gap-2'>
            <Button type='submit' size='sm' disabled={sending || !draft.trim()}>
              {sending ? 'Envoi…' : 'Envoyer'}
            </Button>
            <Button
              type='button'
              size='sm'
              variant='outline'
              disabled={sending}
              onClick={() => {
                setOpen(false)
                setDraft('')
              }}
            >
              Annuler
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

export default MessageThread
