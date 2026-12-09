import Link from 'next/link'
import React, { useCallback, useEffect, useState } from 'react'
import { LuMessageSquare } from 'react-icons/lu'

import MessageAPI from '@/api/message.api'
import { SentMessage } from '@/api/models/message'
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  Notice,
  Skeletons,
} from '@/components/Lv/ui'
import { frenchDateTime } from '@/components/Space/format'
import MessageThread from '@/components/Space/MessageThread'

/**
 * The messages this person wrote to cabinets, newest first, with in-app replies.
 */
const MessagesSection = () => {
  const [messages, setMessages] = useState<SentMessage[] | null>(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [replyingId, setReplyingId] = useState('')
  const [replyError, setReplyError] = useState('')

  const load = useCallback(async () => {
    try {
      setError('')
      setMessages(await MessageAPI.mine())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Chargement impossible')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (error) return <Notice tone='error'>{error}</Notice>
  if (!messages) return <Skeletons count={3} />

  if (!messages.length) {
    return (
      <EmptyState icon={<LuMessageSquare />} title='Aucun message envoyé'>
        Les messages que vous écrivez à un cabinet apparaissent ici, avec leur
        référence. Cherchez un professionnel dans l’annuaire pour lui écrire.
        <span className='mt-4 block'>
          <ButtonLink href='/annuaire' variant='outline' size='sm'>
            Ouvrir l’annuaire
          </ButtonLink>
        </span>
      </EmptyState>
    )
  }

  return (
    <Card title='Mes messages'>
      <ul className='divide-y divide-border'>
        {messages.map((message) => {
          const expanded = open === message.id
          return (
            <li key={message.id} className='py-4'>
              <button
                type='button'
                className='grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3 text-left'
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : message.id)}
              >
                <span className='min-w-0'>
                  <span className='block truncate font-medium text-primary-deep'>
                    {message.subject}
                  </span>
                  <span className='block truncate text-sm text-muted-foreground'>
                    À {message.professional.name || 'un cabinet'}
                    {message.professional.profession
                      ? ` · ${message.professional.profession}`
                      : ''}
                    {' · '}
                    {frenchDateTime(message.createdAt)}
                    {(message.replies?.length ?? 0) > 0
                      ? ` · ${message.replies!.length} réponse${
                          message.replies!.length > 1 ? 's' : ''
                        }`
                      : ''}
                  </span>
                </span>
                <span className='flex flex-col items-end gap-1'>
                  <Badge tone='info'>{message.reference}</Badge>
                  {message.replies?.some(
                    (reply) => reply.authorRole === 'professional',
                  ) ? (
                    <Badge tone='success'>Réponse reçue</Badge>
                  ) : (
                    <Badge tone='warn'>En attente de réponse</Badge>
                  )}
                </span>
              </button>
              {expanded && (
                <div className='mt-3 rounded-xl bg-primary-soft p-4 text-sm'>
                  <p className='whitespace-pre-wrap break-words'>
                    {message.body}
                  </p>
                  {message.professional.id && (
                    <p className='mt-3'>
                      <Link href={`/annuaire/${message.professional.id}`}>
                        <a className='font-medium text-primary hover:underline'>
                          Voir le profil du cabinet
                        </a>
                      </Link>
                    </p>
                  )}
                  <MessageThread
                    replies={message.replies ?? []}
                    selfRole='client'
                    sending={replyingId === message.id}
                    error={
                      replyError && replyingId === message.id ? replyError : ''
                    }
                    onSend={async (body) => {
                      setReplyingId(message.id)
                      setReplyError('')
                      try {
                        await MessageAPI.reply(message.id, body)
                        await load()
                      } catch (cause) {
                        setReplyError(
                          cause instanceof Error
                            ? cause.message
                            : 'Envoi impossible.',
                        )
                        throw cause
                      } finally {
                        setReplyingId('')
                      }
                    }}
                  />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

export default MessagesSection
