import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { LuBell, LuCheckCheck } from 'react-icons/lu'

import SpaceAPI, { NotificationItem, NotificationList } from '@/api/space.api'
import {
  Button,
  EmptyState,
  Notice,
  Pills,
  Skeletons,
  cx,
} from '@/components/Lv/ui'

import { relativeTime } from './format'

/*
 * The bell and the notification list, the same in the cabinet, client and admin
 * spaces. Everything comes from /notifications, which only ever answers with the
 * signed-in person's own rows.
 */

const REFRESH_MS = 60_000

/** Loads the person's notifications and keeps them fresh. */
export const useNotifications = (limit = 30) => {
  const [data, setData] = useState<NotificationList | null>(null)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      setData(await SpaceAPI.notifications(limit))
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Chargement impossible')
    }
  }, [limit])

  useEffect(() => {
    reload()
    const timer = window.setInterval(reload, REFRESH_MS)
    const onFocus = () => reload()
    window.addEventListener('focus', onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [reload])

  const markRead = useCallback(
    async (item: NotificationItem) => {
      if (item.read) return
      // Optimistic: the dot goes out at once, and a failed call puts it back
      // on the next refresh.
      setData((current) =>
        current
          ? {
              unread: Math.max(current.unread - 1, 0),
              list: current.list.map((entry) =>
                entry.id === item.id ? { ...entry, read: true } : entry,
              ),
            }
          : current,
      )
      try {
        await SpaceAPI.readNotification(item.id)
      } catch {
        reload()
      }
    },
    [reload],
  )

  const markAllRead = useCallback(async () => {
    setData((current) =>
      current
        ? {
            unread: 0,
            list: current.list.map((entry) => ({ ...entry, read: true })),
          }
        : current,
    )
    try {
      await SpaceAPI.readAllNotifications()
    } catch {
      reload()
    }
  }, [reload])

  return { data, error, reload, markRead, markAllRead }
}

const Row = ({
  item,
  onOpen,
}: {
  item: NotificationItem
  onOpen: (item: NotificationItem) => void
}) => (
  <button
    type='button'
    onClick={() => onOpen(item)}
    className={cx(
      'flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-primary-soft',
      !item.read && 'bg-primary-soft/60',
    )}
  >
    <span
      aria-hidden='true'
      className={cx(
        'mt-1.5 size-2 shrink-0 rounded-full',
        item.read ? 'bg-transparent' : 'bg-gold',
      )}
    />
    <span className='min-w-0 flex-1'>
      <span className='flex items-baseline justify-between gap-2'>
        <span
          className={cx(
            'truncate text-sm',
            item.read ? 'text-primary-deep' : 'font-semibold text-primary-deep',
          )}
        >
          {item.title}
        </span>
        <time
          dateTime={item.createdAt}
          className='shrink-0 text-xs text-muted-foreground'
        >
          {relativeTime(item.createdAt)}
        </time>
      </span>
      {item.body && (
        <span className='mt-0.5 line-clamp-2 block text-sm text-muted-foreground'>
          {item.body}
        </span>
      )}
    </span>
  </button>
)

/** The bell in the header, with its unread count and a short list. */
export const NotificationBell = ({ allHref }: { allHref: string }) => {
  const router = useRouter()
  const { data, markRead, markAllRead } = useNotifications(8)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return undefined
    // The space lives in a shadow root, so "outside" is read from the event's
    // composed path rather than its target.
    const onPointer = (event: MouseEvent) => {
      if (box.current && !event.composedPath().includes(box.current)) {
        setOpen(false)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const unread = data?.unread ?? 0

  const openItem = (item: NotificationItem) => {
    markRead(item)
    setOpen(false)
    if (item.link) router.push(item.link)
  }

  return (
    <div ref={box} className='relative'>
      <button
        type='button'
        aria-label={
          unread
            ? `Notifications : ${unread} non lue${unread > 1 ? 's' : ''}`
            : 'Notifications'
        }
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className='relative rounded-md p-2 text-primary-deep hover:bg-muted'
      >
        <LuBell className='size-5' />
        {unread > 0 && (
          <span className='absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.65rem] font-semibold leading-4 text-gold-foreground'>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className='absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-lift'>
          <div className='flex items-center justify-between border-b border-border px-4 py-3'>
            <p className='text-sm font-semibold text-primary-deep'>
              Notifications
            </p>
            {unread > 0 && (
              <button
                type='button'
                onClick={markAllRead}
                className='inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline'
              >
                <LuCheckCheck className='size-3.5' /> Tout marquer comme lu
              </button>
            )}
          </div>

          <div className='max-h-96 divide-y divide-border overflow-y-auto'>
            {data?.list.length ? (
              data.list.map((item) => (
                <Row key={item.id} item={item} onOpen={openItem} />
              ))
            ) : (
              <p className='px-4 py-8 text-center text-sm text-muted-foreground'>
                {data ? 'Rien de nouveau pour le moment.' : 'Chargement…'}
              </p>
            )}
          </div>

          <Link href={allHref}>
            <a
              onClick={() => setOpen(false)}
              className='block border-t border-border px-4 py-3 text-center text-sm font-medium text-primary hover:bg-primary-soft'
            >
              Voir toutes les notifications
            </a>
          </Link>
        </div>
      )}
    </div>
  )
}

type Filter = 'all' | 'unread'

/** The full list, for the notifications page of each space. */
export const NotificationsPanel = () => {
  const router = useRouter()
  const { data, error, markRead, markAllRead } = useNotifications(100)
  const [filter, setFilter] = useState<Filter>('all')

  const items = (data?.list ?? []).filter(
    (item) => filter === 'all' || !item.read,
  )

  const open = (item: NotificationItem) => {
    markRead(item)
    if (item.link) router.push(item.link)
  }

  return (
    <>
      {error && <Notice tone='error'>{error}</Notice>}

      <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
        <Pills<Filter>
          label='Filtrer les notifications'
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'Toutes', count: data?.list.length },
            { value: 'unread', label: 'Non lues', count: data?.unread },
          ]}
        />
        <Button
          variant='outline'
          size='sm'
          disabled={!data?.unread}
          onClick={markAllRead}
        >
          <LuCheckCheck /> Tout marquer comme lu
        </Button>
      </div>

      {!data && !error ? (
        <Skeletons count={4} />
      ) : items.length ? (
        <div className='divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card'>
          {items.map((item) => (
            <Row key={item.id} item={item} onOpen={open} />
          ))}
        </div>
      ) : (
        <EmptyState icon={<LuBell />} title='Aucune notification'>
          {filter === 'unread'
            ? 'Tout est à jour : rien à lire.'
            : 'Les réservations, messages et décisions de l’équipe apparaîtront ici.'}
        </EmptyState>
      )}
    </>
  )
}
