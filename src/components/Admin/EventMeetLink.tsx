import React, { useState } from 'react'
import { LuLink, LuAlertTriangle } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import { Badge, Button, INPUT, Notice } from '@/components/Lv/ui'

import type { ContentItem } from './ContentAdmin'
import {
  dateTimeLabel,
  mailedLabel,
  meetConsequence,
  meetHeadline,
  meetLinkProblem,
  MeetState,
  needingMeetLink,
} from './eventMeet'

/*
 * The Google Meet link of one webinar, for the team.
 *
 * Qanoune makes the link by itself when the first registration is confirmed. When
 * Google refuses or is not reachable, the reason is shown here in a warning (and the
 * administrators got a notice), and the team pastes a link by hand: it is checked,
 * kept, and mailed to the people already registered. The same box replaces or
 * removes a link, and "Réessayer avec Google" asks Google again.
 */
type Saved = { meet: MeetState; mailed: number }

export const MeetAlert = ({ items }: { items: ContentItem[] }) => {
  const todo = needingMeetLink(items)
  if (!todo.length) return null
  return (
    <Notice tone='error'>
      <span className='flex items-start gap-2'>
        <LuAlertTriangle className='mt-0.5 size-4 shrink-0' aria-hidden />
        <span>
          <strong>
            Google Meet : {todo.length} webinaire{todo.length > 1 ? 's' : ''} à
            traiter.
          </strong>{' '}
          Le lien n’a pas pu être généré automatiquement ou n’existe pas encore
          : {todo.map((item) => `« ${item.title} »`).join(', ')}. Ouvrez le
          webinaire ci-dessous et collez un lien Google Meet.
        </span>
      </span>
    </Notice>
  )
}

const EventMeetLink = ({
  item,
  reload,
}: {
  item: ContentItem
  reload: () => Promise<void>
}) => {
  const meet = item.meet
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [working, setWorking] = useState(false)
  const [notice, setNotice] = useState<{
    tone: 'error' | 'success'
    text: string
  } | null>(null)

  if (!meet) return null

  const showForm = editing || (meet.attention && !meet.link)

  const send = async (body: { meetLink?: string | null; generate?: true }) => {
    setWorking(true)
    setNotice(null)
    try {
      const saved = await AdminAPI.put<Saved>(
        `events/meet-link/${item.id}`,
        body,
      )
      setEditing(false)
      setValue('')
      if (body.generate) {
        setNotice(
          saved.meet.link
            ? { tone: 'success', text: mailedLabel(saved.mailed) }
            : {
                tone: 'error',
                text: `Google n’a toujours pas donné de lien${
                  saved.meet.error ? ` : ${saved.meet.error}` : '.'
                }`,
              },
        )
      } else {
        setNotice({
          tone: 'success',
          text: saved.meet.link
            ? mailedLabel(saved.mailed)
            : 'Lien retiré. Il sera généré de nouveau à la prochaine inscription.',
        })
      }
      await reload()
    } catch (error) {
      setNotice({
        tone: 'error',
        text: (error as Error).message || 'Le lien n’a pas été enregistré.',
      })
    } finally {
      setWorking(false)
    }
  }

  const save = (event: React.FormEvent) => {
    event.preventDefault()
    const problem = meetLinkProblem(value)
    if (problem) {
      setNotice({ tone: 'error', text: problem })
      return
    }
    send({ meetLink: value.trim() })
  }

  const remove = () => {
    if (
      !window.confirm(
        'Retirer ce lien Google Meet ? Les inscrits ne le verront plus.',
      )
    ) {
      return
    }
    send({ meetLink: null })
  }

  return (
    <div className='mt-4 border-t border-border pt-4'>
      {meet.attention && (
        <div
          role='alert'
          className='mb-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive'
        >
          <p className='flex items-start gap-2 font-semibold'>
            <LuAlertTriangle className='mt-0.5 size-4 shrink-0' aria-hidden />
            {meetHeadline(meet)}
          </p>
          {meet.error && (
            <p className='mt-1 break-words'>
              Raison : {meet.error}
              {meet.errorAt ? ` (${dateTimeLabel(meet.errorAt)})` : ''}
            </p>
          )}
          <p className='mt-1'>{meetConsequence(meet)}</p>
        </div>
      )}

      <div className='flex flex-wrap items-center gap-2 text-sm'>
        <LuLink className='size-4 text-primary' aria-hidden />
        <span className='font-medium text-primary-deep'>Lien Google Meet</span>
        {meet.link ? (
          <Badge tone='success'>Prêt</Badge>
        ) : (
          <Badge tone={meet.attention ? 'danger' : 'muted'}>
            {meet.attention ? 'Manquant' : 'Pas encore généré'}
          </Badge>
        )}
        {meet.link && (
          <a
            href={meet.link}
            target='_blank'
            rel='noopener noreferrer'
            className='break-all text-primary underline'
          >
            {meet.link}
          </a>
        )}
        {meet.link && !editing && (
          <span className='ml-auto flex gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={working}
              onClick={() => {
                setEditing(true)
                setValue(meet.link ?? '')
                setNotice(null)
              }}
            >
              Modifier
            </Button>
            <Button
              size='sm'
              variant='outline'
              disabled={working}
              onClick={remove}
            >
              Retirer
            </Button>
          </span>
        )}
        {!meet.link && !showForm && (
          <Button
            size='sm'
            variant='outline'
            className='ml-auto'
            onClick={() => {
              setEditing(true)
              setNotice(null)
            }}
          >
            Ajouter un lien à la main
          </Button>
        )}
      </div>

      {!meet.link && !meet.attention && !showForm && (
        <p className='mt-1 text-xs text-muted-foreground'>
          Le lien est créé automatiquement à la première inscription confirmée.
        </p>
      )}

      {showForm && (
        <form onSubmit={save} className='mt-3 grid gap-2'>
          <label className='text-sm'>
            {meet.link
              ? 'Nouveau lien Google Meet'
              : 'Coller un lien Google Meet'}
            <input
              type='url'
              required
              className={`${INPUT} mt-1`}
              placeholder='https://meet.google.com/abc-defg-hij'
              value={value}
              onChange={(event) => setValue(event.target.value)}
              disabled={working}
            />
          </label>
          <p className='text-xs text-muted-foreground'>
            Créez la réunion sur meet.google.com, puis collez son lien ici. Il
            est envoyé par e-mail aux inscrits confirmés
            {meet.link ? ' et remplace l’ancien lien' : ''}.
          </p>
          <div className='flex flex-wrap gap-2'>
            <Button size='sm' type='submit' disabled={working}>
              {working ? 'Enregistrement…' : 'Enregistrer le lien'}
            </Button>
            {!meet.link && (
              <Button
                size='sm'
                variant='outline'
                disabled={working}
                onClick={() => send({ generate: true })}
              >
                Réessayer avec Google
              </Button>
            )}
            {(editing || meet.link) && (
              <Button
                size='sm'
                variant='ghost'
                disabled={working}
                onClick={() => {
                  setEditing(false)
                  setValue('')
                  setNotice(null)
                }}
              >
                Annuler
              </Button>
            )}
          </div>
        </form>
      )}

      {notice && (
        <div className='mt-3'>
          <Notice tone={notice.tone}>{notice.text}</Notice>
        </div>
      )}
    </div>
  )
}

export default EventMeetLink
