import Head from 'next/head'
import Link from 'next/link'
import React, { useState } from 'react'
import { LuLock, LuLogOut, LuPencil } from 'react-icons/lu'

import { WeeklyHour } from '@/api/space.api'
import AvatarUploader from '@/components/EspacePro/AvatarUploader'
import {
  ProEntry,
  ProSection,
  RAIL_MAIN,
  RAIL_MORE,
  hrefFor,
  sectionClosed,
} from '@/components/EspacePro/cabinetNav'
import HoursDialog from '@/components/EspacePro/HoursDialog'
import SuitsBookingDialog from '@/components/EspacePro/SuitsBookingDialog'
import LegalNoticeBar from '@/components/Legal/LegalNoticeBar'
import LvRoot from '@/components/Lv/LvRoot'
import { Skeletons, cx, initialsOf } from '@/components/Lv/ui'
import { useNotifications } from '@/components/Space/Notifications'

/*
 * The frame of the cabinet space, as drawn in the Figma "Qanoune_dashboard":
 * a white header with the logo and the signed-in person, a rail of round icons on
 * the left (the filled indigo one is where you are), and on every page the same
 * left column — profile card with its two counters, the opening hours, and the
 * subscription — beside the page itself on a pale lilac ground.
 */

const INDIGO = 'bg-[#2a0ac3]'

/** One round icon of the rail. */
const RailLink = ({
  entry,
  active,
  dot,
  locked,
}: {
  entry: ProEntry
  active: boolean
  dot?: boolean
  /** Access: the page stays listed, but it is closed until Plus. */
  locked?: boolean
}) => {
  const Icon = entry.icon
  const label = locked
    ? `${entry.label}. Upgradez votre plan maintenant`
    : entry.label
  return (
    <Link href={hrefFor(entry.key)}>
      <a
        aria-label={label}
        title={label}
        aria-current={active ? 'page' : undefined}
        className={cx(
          'relative grid size-14 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#2a0ac3]',
          active
            ? `${INDIGO} text-white`
            : 'text-[#2c1799] hover:bg-[#2a0ac3]/10',
          locked && !active && 'opacity-45',
        )}
      >
        <Icon className='size-7' />
        {locked && (
          <span className='absolute bottom-1 right-1 grid size-4 place-items-center rounded-full bg-white text-[#2c1799] ring-1 ring-[#e3e6f0]'>
            <LuLock className='size-2.5' aria-hidden='true' />
          </span>
        )}
        {dot && !locked && (
          <span
            aria-hidden='true'
            className='absolute right-3 top-3 size-2.5 rounded-full bg-[#ff445b] ring-2 ring-white'
          />
        )}
      </a>
    </Link>
  )
}

/** Opening hours as the side card prints them: one line per working day. */
const DAYS: [number, string][] = [
  [1, 'Lundi'],
  [2, 'Mardi'],
  [3, 'Mercredi'],
  [4, 'Jeudi'],
  [5, 'Vendredi'],
  [6, 'Samedi'],
  [0, 'Dimanche'],
]

const dayLine = (hours: WeeklyHour[], day: number): string =>
  hours
    .filter((hour) => hour.dayOfWeek === day)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((hour) => `${hour.startTime.slice(0, 5)}-${hour.endTime.slice(0, 5)}`)
    .join(' · ')

/**
 * The plans from the lowest to the highest. Upgrade is only offered upwards:
 * Access is the welcome offer of a new cabinet, so nobody goes back to it.
 */
const PLAN_ROWS = [
  { name: 'plan-marhaba', label: 'Plan Access' },
  { name: 'plan-oustad', label: 'Plan Access Plus' },
  { name: 'plan-suits', label: 'Plan Suits' },
]

export type ProSideProps = {
  name: string
  profession: string
  avatar?: string | null
  visits: number
  phoneClicks: number
  /** Null while loading. */
  hours: WeeklyHour[] | null
  /** The active plan's name (`plan-oustad`…), if any. */
  plan: string | null
  planExpires?: string | null
  onAvatarUploaded: () => void | Promise<void>
  /** The hours as just saved from the Horaires card, so the page behind follows. */
  onHoursSaved: (hours: WeeklyHour[]) => void
  /** After a Suits meeting is booked, so the plans of the page behind follow. */
  onSuitsBooked?: () => void
}

const SideCard = ({
  title,
  action,
  children,
  className,
}: {
  title?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) => (
  <section className={cx('rounded-[24px] bg-white p-5', className)}>
    {title && (
      <div className='mb-3 flex items-center justify-between gap-2 border-b border-[#e3e6f0] pb-2'>
        <h2 className='text-lg font-bold text-[#0f0a3c]'>{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
)

const ProSide = (props: ProSideProps) => {
  const {
    name,
    profession,
    avatar,
    visits,
    phoneClicks,
    hours,
    plan,
    planExpires,
    onAvatarUploaded,
    onHoursSaved,
    onSuitsBooked,
  } = props
  const [dialog, setDialog] = useState<'hours' | 'suits' | null>(null)
  const currentRank = PLAN_ROWS.findIndex((row) => row.name === plan)

  return (
    <div className='space-y-5'>
      <SideCard>
        <AvatarUploader
          variant='card'
          name={name || '?'}
          src={avatar}
          onUploaded={onAvatarUploaded}
        />
        <h2 className='mt-4 text-center text-lg font-bold text-[#0f0a3c]'>
          {name || '—'}
        </h2>
        <p className='border-b border-[#e3e6f0] pb-3 text-center text-xs text-muted-foreground'>
          {profession || 'Professionnel'}
        </p>
        <div className='mt-4 space-y-3'>
          <div className='rounded-lg bg-[#2c1799] py-3 text-center text-white'>
            <strong className='block text-xl font-bold leading-tight'>
              {visits}
            </strong>
            <span className='text-sm font-medium'>visites</span>
          </div>
          <div className='rounded-lg bg-[#2c1799] py-3 text-center text-white'>
            <strong className='block text-xl font-bold leading-tight'>
              {phoneClicks}
            </strong>
            <span className='text-sm font-medium'>Téléphone clics</span>
          </div>
        </div>
      </SideCard>

      <SideCard
        title='Horaires'
        action={
          <button
            type='button'
            aria-label='Modifier mes horaires'
            title='Modifier mes horaires'
            onClick={() => setDialog('hours')}
            className='grid size-7 place-items-center rounded-full bg-[#d9d9d9] text-[#2c1799] hover:bg-[#cfcfcf]'
          >
            <LuPencil className='size-3.5' />
          </button>
        }
      >
        {hours === null ? (
          <Skeletons count={2} />
        ) : (
          <dl className='space-y-1.5 text-xs'>
            {DAYS.map(([day, label]) => {
              const line = dayLine(hours, day)
              // A day with no window is not listed: the card shows when to book,
              // not a column of dashes.
              if (!line && (day === 0 || day === 6)) return null
              return (
                <div key={day} className='flex justify-between gap-3'>
                  <dt className='text-[#0f0a3c]'>{label}</dt>
                  <dd
                    className={
                      line ? 'text-[#0f0a3c]' : 'text-muted-foreground'
                    }
                  >
                    {line || 'Fermé'}
                  </dd>
                </div>
              )
            })}
          </dl>
        )}
      </SideCard>

      <SideCard title='Plan d’abonnement'>
        <ul className='space-y-2'>
          {PLAN_ROWS.map((row, rank) => {
            const current = plan === row.name
            const upgrade = rank > currentRank && rank > 0
            return (
              <li key={row.name}>
                {current ? (
                  <span className='block rounded-lg bg-gradient-to-r from-[#e82499] to-[#2a0ac3] px-3 py-2.5 text-center text-sm font-semibold text-white'>
                    {row.label}
                  </span>
                ) : (
                  <span className='flex items-center justify-between gap-2 rounded-lg bg-[#d9d9d9] px-3 py-2 text-sm font-bold italic text-[#0f0a3c]'>
                    {row.label}
                    {upgrade &&
                      (row.name === 'plan-suits' ? (
                        <button
                          type='button'
                          onClick={() => setDialog('suits')}
                          className='rounded-full bg-gradient-to-r from-[#e82499] to-[#2a0ac3] px-3 py-1 text-[0.65rem] font-semibold not-italic text-white'
                        >
                          Upgrade
                        </button>
                      ) : (
                        <Link
                          href={`/paiement?plan=${row.name === 'plan-oustad' ? 'access-plus' : row.name}`}
                        >
                          <a className='rounded-full bg-gradient-to-r from-[#e82499] to-[#2a0ac3] px-3 py-1 text-[0.65rem] font-semibold not-italic text-white'>
                            Upgrade
                          </a>
                        </Link>
                      ))}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
        {planExpires && (
          <p className='mt-3 text-xs text-muted-foreground'>
            Valable jusqu’au {planExpires}.
          </p>
        )}
      </SideCard>

      {dialog === 'hours' && (
        <HoursDialog onClose={() => setDialog(null)} onSaved={onHoursSaved} />
      )}
      {dialog === 'suits' && (
        <SuitsBookingDialog
          profession={profession}
          onClose={() => setDialog(null)}
          onBooked={() => onSuitsBooked?.()}
        />
      )}
    </div>
  )
}

type FrameProps = {
  title: string
  active: ProSection
  user: { name: string; avatar?: string | null }
  side: ProSideProps
  messagesCount?: number
  onLogout: () => void
  /** While the session is being read, or a redirect is under way. */
  waiting?: boolean
  /**
   * The offer chosen at sign-up (Access Plus, Suits) is not paid for yet.
   *
   * Nothing of the cabinet space exists until then — not the navigation rail,
   * not the profile card, not the hours editor, not the visit counters: the
   * account is real, but there is nothing to show or edit inside it. Only the
   * header (to sign out) and the page itself (the payment screen) remain.
   */
  unpaid?: boolean
  children: React.ReactNode
}

const ProShell = ({
  active,
  user,
  side,
  messagesCount,
  onLogout,
  unpaid,
  children,
}: Omit<FrameProps, 'title' | 'waiting'>) => {
  const { data } = useNotifications(1)
  const unread = (data?.unread ?? 0) > 0

  const rail = (
    <>
      {RAIL_MAIN.map((entry) => (
        <RailLink
          key={entry.key}
          entry={entry}
          active={entry.key === active}
          locked={sectionClosed(side.plan, entry.key)}
          dot={
            (entry.key === 'notifications' && unread) ||
            (entry.key === 'messages' && !!messagesCount)
          }
        />
      ))}
      <span
        aria-hidden='true'
        className='my-1 h-px w-10 shrink-0 bg-[#e3e6f0] max-lg:hidden'
      />
      {RAIL_MORE.map((entry) => (
        <RailLink
          key={entry.key}
          entry={entry}
          active={entry.key === active}
          locked={sectionClosed(side.plan, entry.key)}
        />
      ))}
    </>
  )

  return (
    <div className='pro-skin min-h-screen bg-[#f1f5ff]'>
      <header className='sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#2a0ac3]/15 bg-white px-4 md:px-8'>
        <Link href='/'>
          <a aria-label='Qanoune.com — retour au site'>
            <img
              src='/img/logo_qa.svg'
              alt='Qanoune.com'
              className='h-12 w-auto'
            />
          </a>
        </Link>
        <div className='flex items-center gap-4'>
          <span
            aria-hidden='true'
            className='hidden h-10 w-px bg-[#cfcfcf] sm:block'
          />
          <p className='hidden text-base font-semibold text-black sm:block'>
            {user.name}
          </p>
          {user.avatar ? (
            <img
              src={user.avatar}
              alt=''
              className='size-9 rounded-full object-cover'
            />
          ) : (
            <span className='grid size-9 place-items-center rounded-full bg-[#2c1799] text-xs font-semibold text-white'>
              {initialsOf(user.name)}
            </span>
          )}
          <button
            type='button'
            aria-label='Se déconnecter'
            title='Se déconnecter'
            onClick={onLogout}
            className='rounded-full p-2 text-[#2c1799] hover:bg-[#2a0ac3]/10'
          >
            <LuLogOut className='size-5' />
          </button>
        </div>
      </header>

      <div className='flex flex-col lg:flex-row'>
        {/* The rail: a column on a desktop, a swipeable row on a phone. Nothing
            to navigate to while the offer is unpaid, so it is not shown. */}
        {!unpaid && (
          <nav
            aria-label='Navigation de l’espace cabinet'
            className='flex shrink-0 gap-2 overflow-x-auto border-b border-[#2a0ac3]/15 bg-white px-3 py-2 lg:sticky lg:top-20 lg:h-[calc(100vh-5rem)] lg:w-[88px] lg:flex-col lg:items-center lg:overflow-y-auto lg:border-b-0 lg:border-r lg:py-6'
          >
            {rail}
          </nav>
        )}

        <main className='min-w-0 flex-1 px-4 py-6 md:px-8 lg:py-8'>
          <div className='mx-auto max-w-[1180px]'>
            <LegalNoticeBar variant='space' />
          </div>
          {unpaid ? (
            <div className='mx-auto max-w-[760px]'>{children}</div>
          ) : (
            <div className='mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8'>
              <aside className='order-2 lg:order-1'>
                <ProSide {...side} />
              </aside>
              <div className='order-1 min-w-0 lg:order-2'>{children}</div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

/** The cabinet frame inside its own style root, with a skeleton while the session is read. */
const ProFrame = ({ waiting, title, unpaid, ...props }: FrameProps) => (
  <>
    <Head>
      <title>{`${title} | Qanoune`}</title>
      <meta name='robots' content='noindex' />
    </Head>
    <LvRoot>
      {waiting ? (
        <div className='mx-auto max-w-xl px-4 py-16'>
          <Skeletons count={3} />
        </div>
      ) : (
        <ProShell unpaid={unpaid} {...props} />
      )}
    </LvRoot>
  </>
)

export default ProFrame
