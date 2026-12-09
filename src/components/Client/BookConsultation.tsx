import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  LuAlertTriangle,
  LuArrowRight,
  LuBell,
  LuCalendarCheck,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuFile,
  LuFileUp,
  LuMail,
  LuPhone,
  LuPenLine,
  LuVideo,
  LuX,
} from 'react-icons/lu'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { BookingConfirmation, ScheduleInfo, Slot } from '@/api/models/booking'
import { AccountSpace } from '@/api/space.api'
import {
  BOOKING_HORIZON_DAYS,
  dayOfMonth,
  dayStrip,
  formatDateTime,
  formatDay,
  formatTime,
  groupByDay,
  mondayOfWeek,
  PRACTICE_ZONE,
  WEEK_STRIP_DAYS,
  weekdayShort,
} from '@/components/Booking/format'
import { Button, ButtonLink, Card, cx, INPUT, Notice } from '@/components/Lv/ui'
import {
  MAX_ATTACHMENT_MB,
  MAX_ATTACHMENTS,
  rejectFiles,
  sizeLabel,
} from '@/components/Reservation/attachments'
import { ECONSULTATION_TYPE_ID } from '@/components/Reservation/data'
import MeetLinkLine from '@/components/Space/MeetLinkLine'

const DAY_MS = 24 * 60 * 60 * 1000

const FORMATS = [
  { id: 'visio', label: 'Visioconférence', hint: 'Google Meet', Icon: LuVideo },
  {
    id: 'tel',
    label: 'Appel téléphonique',
    hint: 'Nous vous appelons',
    Icon: LuPhone,
  },
  {
    id: 'ecrit',
    label: 'Consultation écrite',
    hint: 'Réponse par écrit',
    Icon: LuPenLine,
  },
] as const

type Step =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'need'; info: ScheduleInfo | null }
  | { kind: 'slot'; info: ScheduleInfo }
  | { kind: 'done'; confirmation: BookingConfirmation | null }

const newKey = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`

const StepDots = ({ active }: { active: 0 | 1 }) => (
  <ol className='mb-5 flex items-center gap-3 text-sm' aria-label='Étapes'>
    {['Votre besoin', 'Votre créneau'].map((label, index) => (
      <li key={label} className='flex items-center gap-2'>
        <span
          className={cx(
            'grid size-6 place-items-center rounded-full text-xs font-semibold',
            index <= active
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {index + 1}
        </span>
        <span
          className={cx(
            'font-medium',
            index === active ? 'text-primary-deep' : 'text-muted-foreground',
          )}
        >
          {label}
        </span>
        {index === 0 && <span className='mx-1 h-px w-8 bg-border' />}
      </li>
    ))}
  </ol>
)

/** The week strip and the hours under it, in the space's own look. */
const SlotChooser = ({
  slots,
  value,
  onChange,
}: {
  slots: Slot[]
  value: string | null
  onChange: (startAt: string | null) => void
}) => {
  const days = useMemo(() => groupByDay(slots), [slots])
  const openDays = days.map((d) => d.day)
  const [dayKey, setDayKey] = useState<string | null>(null)
  const [weekStart, setWeekStart] = useState<string | null>(null)

  useEffect(() => {
    const first = groupByDay(slots)[0]
    setDayKey(first ? first.day : null)
    setWeekStart(first ? mondayOfWeek(first.day) : null)
  }, [slots])

  const shownWeek =
    weekStart ?? (openDays[0] ? mondayOfWeek(openDays[0]) : null)
  const weekDays = shownWeek
    ? dayStrip(shownWeek, WEEK_STRIP_DAYS).map((key) => ({
        key,
        slots: days.find((d) => d.day === key)?.slots ?? [],
      }))
    : []
  const weekEnd = weekDays.length ? weekDays[weekDays.length - 1].key : null
  const earlier = shownWeek
    ? [...openDays].reverse().find((d) => d < shownWeek)
    : undefined
  const later = weekEnd ? openDays.find((d) => d > weekEnd) : undefined
  const previousWeek = earlier ? mondayOfWeek(earlier) : null
  const nextWeek = later ? mondayOfWeek(later) : null
  const currentDay = days.find((d) => d.day === dayKey) ?? null

  return (
    <div>
      <div className='flex items-center gap-2'>
        <button
          type='button'
          aria-label='Semaine précédente'
          disabled={!previousWeek}
          onClick={() => previousWeek && setWeekStart(previousWeek)}
          className='grid size-9 shrink-0 place-items-center rounded-full border border-border bg-card text-primary-deep disabled:opacity-40'
        >
          <LuChevronLeft />
        </button>
        <div className='grid min-w-0 flex-1 grid-cols-3 gap-2 sm:grid-cols-6'>
          {weekDays.map((d) => (
            <button
              key={d.key}
              type='button'
              disabled={!d.slots.length}
              onClick={() => {
                setDayKey(d.key)
                onChange(null)
              }}
              className={cx(
                'flex flex-col items-center rounded-xl border px-2 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                d.key === dayKey
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-primary-deep hover:bg-primary-soft',
              )}
            >
              <b className='text-xs font-semibold uppercase'>
                {weekdayShort(d.key)}
              </b>
              <span className='text-lg font-semibold'>{dayOfMonth(d.key)}</span>
            </button>
          ))}
        </div>
        <button
          type='button'
          aria-label='Semaine suivante'
          disabled={!nextWeek}
          onClick={() => nextWeek && setWeekStart(nextWeek)}
          className='grid size-9 shrink-0 place-items-center rounded-full border border-border bg-card text-primary-deep disabled:opacity-40'
        >
          <LuChevronRight />
        </button>
      </div>

      {weekDays.length > 0 && weekEnd && (
        <p className='mt-2 text-center text-xs text-muted-foreground'>
          {formatDay(`${weekDays[0].key}T12:00:00Z`)} —{' '}
          {formatDay(`${weekEnd}T12:00:00Z`)}
        </p>
      )}

      <div className='mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6'>
        {currentDay?.slots.map((slot) => (
          <button
            key={slot.start}
            type='button'
            onClick={() => onChange(slot.start)}
            className={cx(
              'rounded-full border px-3 py-2 text-sm font-medium transition-colors',
              value === slot.start
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-primary-deep hover:bg-primary-soft',
            )}
          >
            {formatTime(slot.start)}
          </button>
        ))}
      </div>
    </div>
  )
}

type Props = {
  space: AccountSpace
  /** The personal token of a booking that is already started (e-mail, list). */
  resumeToken?: string
  /** The space is read again after something was booked. */
  onChanged: () => void
}

/**
 * Réserver une consultation, inside "Mon espace".
 *
 * Two steps, no leaving the dashboard: describe the need, then pick the day and
 * the hour. Confirming the time is what books it — the server then creates the
 * Google Meet room and e-mails the confirmation. The consultation is paid by the
 * subscription (the credit is the one the space shows), so no payment page
 * appears. A booking left half-way (need written, no time yet) is shown in the
 * space as « à planifier » and reopens here at the right step.
 */
const BookConsultation = ({ space, resumeToken, onChanged }: Props) => {
  const [step, setStep] = useState<Step>(
    resumeToken ? { kind: 'loading' } : { kind: 'need', info: null },
  )
  const [format, setFormat] = useState<string>('visio')
  const [objet, setObjet] = useState('')
  const [besoin, setBesoin] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [slots, setSlots] = useState<Slot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [startAt, setStartAt] = useState<string | null>(null)

  // One key per booking attempt, and the booking it made: a retry after a
  // failed step continues THAT booking instead of spending a second credit.
  const attemptKey = useRef(newKey())
  const token = useRef<string | null>(resumeToken ?? null)

  const loadSlots = useCallback((info: ScheduleInfo) => {
    const now = new Date()
    setSlotsLoading(true)
    BookingAPI.getAvailability({
      professionalId: info.professionalAccountId ?? undefined,
      consultationTypeId: info.consultationTypeId,
      from: now,
      to: new Date(now.getTime() + BOOKING_HORIZON_DAYS * DAY_MS),
    })
      .then(setSlots)
      .catch((e) => setError((e as BookingError).message))
      .finally(() => setSlotsLoading(false))
  }, [])

  // Reopen a booking that was started: at the need, at the time, or as done.
  useEffect(() => {
    if (!resumeToken) return undefined
    let cancelled = false
    BookingAPI.getScheduleInfo(resumeToken)
      .then((info) => {
        if (cancelled) return
        if (info.status === 'confirmed' || info.status === 'completed') {
          setStep({ kind: 'done', confirmation: null })
        } else if (info.status !== 'awaiting_slot') {
          setStep({
            kind: 'error',
            message:
              'Cette réservation ne peut plus être complétée (elle est annulée ou expirée). Vous pouvez en commencer une nouvelle.',
          })
        } else if (!info.subject) {
          setStep({ kind: 'need', info })
        } else {
          setStep({ kind: 'slot', info })
          loadSlots(info)
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setStep({ kind: 'error', message: (e as BookingError).message })
        }
      })
    return () => {
      cancelled = true
    }
  }, [resumeToken, loadSlots])

  const onFiles = (chosen: FileList | null) => {
    if (!chosen) return
    const refusal = rejectFiles([...files, ...Array.from(chosen)])
    if (refusal) {
      setFileError(refusal)
      return
    }
    setFileError(null)
    setFiles((current) => [...current, ...Array.from(chosen)])
  }

  const formatLabel = FORMATS.find((item) => item.id === format)?.label ?? ''

  const submitNeed = async () => {
    const found: Record<string, string> = {}
    if (!objet.trim()) found.objet = 'Indiquez l’objet de la consultation'
    if (!besoin.trim()) found.besoin = 'Décrivez votre besoin'
    setErrors(found)
    if (Object.keys(found).length) return
    if (step.kind !== 'need') return

    setBusy(true)
    setError(null)
    try {
      let info = step.info
      if (!token.current) {
        const origin = window.location.origin
        const held = await BookingAPI.requestMine({
          idempotencyKey: attemptKey.current,
          useIncludedCredit: true,
          consultationTypeId: ECONSULTATION_TYPE_ID,
          timezone: PRACTICE_ZONE,
          returnUrl: `${origin}/mon-espace?section=appointments`,
          failUrl: `${origin}/rendez-vous/echec`,
        })
        if (held.redirectUrl) {
          // Nothing should be owed while a credit remains; if it is, do not
          // send them to a payment page from here.
          throw new BookingError(
            'Votre abonnement ne couvre plus de consultation pour le moment. Consultez « Mon offre » pour le renouveler.',
            402,
          )
        }
        token.current = held.slotToken ?? held.cancellationToken ?? null
      }
      if (!token.current) {
        throw new BookingError('La réservation n’a pas pu être créée.', 500)
      }
      if (!info) info = await BookingAPI.getScheduleInfo(token.current)

      const note = [
        formatLabel ? `Format souhaité : ${formatLabel}` : null,
        '',
        besoin.trim(),
      ]
        .filter((line) => line !== null)
        .join('\n')
      const saved = await BookingAPI.submitNeed({
        token: token.current,
        subject: objet.trim(),
        clientNote: note,
      })

      if (files.length) {
        try {
          await BookingAPI.uploadAttachments({
            appointmentId: info.appointmentId,
            token: token.current,
            files,
          })
        } catch (e) {
          setError(
            `Votre besoin est enregistré, mais vos pièces jointes n’ont pas été envoyées : ${
              (e as BookingError).message
            }`,
          )
          setBusy(false)
          return
        }
      }

      const next = { ...info, ...saved }
      setStep({ kind: 'slot', info: next })
      loadSlots(next)
      onChanged()
    } catch (e) {
      const failure = e as BookingError
      // The server answered: a new click is a new attempt, unless a booking
      // already exists (then the retry continues it through `token`).
      if (failure.status && !token.current) attemptKey.current = newKey()
      setError(failure.message)
    }
    setBusy(false)
  }

  const confirmSlot = async () => {
    if (step.kind !== 'slot' || !startAt || !token.current) return
    setBusy(true)
    setError(null)
    try {
      const confirmation = await BookingAPI.schedule({
        token: token.current,
        startAt,
        timezone: PRACTICE_ZONE,
      })
      setStep({ kind: 'done', confirmation })
      onChanged()
    } catch (e) {
      const failure = e as BookingError
      if (failure.status === 409) {
        // Taken while they were deciding: show the calendar as it is now.
        setStartAt(null)
        loadSlots(step.info)
      }
      setError(failure.message)
    }
    setBusy(false)
  }

  if (step.kind === 'loading') {
    return (
      <Card>
        <p className='text-sm text-muted-foreground'>
          Chargement de votre réservation…
        </p>
      </Card>
    )
  }

  if (step.kind === 'error') {
    return (
      <Card>
        <Notice tone='error'>{step.message}</Notice>
        <ButtonLink href='/mon-espace?section=appointments' variant='outline'>
          Mes rendez-vous
        </ButtonLink>
      </Card>
    )
  }

  if (step.kind === 'done') {
    const summary = step.confirmation?.confirmation?.summary ?? null
    return (
      <Card>
        <div className='flex items-start gap-4'>
          <span className='grid size-12 shrink-0 place-items-center rounded-2xl bg-success/10 text-success [&_svg]:size-6'>
            <LuCheck />
          </span>
          <div className='min-w-0 flex-1'>
            <h2 className='text-lg font-semibold text-primary-deep'>
              {summary
                ? 'Votre rendez-vous est confirmé'
                : 'Votre rendez-vous est déjà planifié'}
            </h2>
            {summary && (
              <dl className='mt-4 grid gap-3 rounded-xl bg-primary-soft p-4 text-sm sm:grid-cols-2'>
                <div>
                  <dt className='text-xs text-muted-foreground'>Date</dt>
                  <dd className='font-semibold text-primary-deep'>
                    {summary.longStartLabel} ({summary.zoneLabel})
                  </dd>
                </div>
                <div>
                  <dt className='text-xs text-muted-foreground'>
                    Consultation
                  </dt>
                  <dd className='font-semibold text-primary-deep'>
                    {summary.serviceName}
                  </dd>
                </div>
                <div>
                  <dt className='text-xs text-muted-foreground'>Formule</dt>
                  <dd className='font-semibold text-primary-deep'>
                    Incluse dans votre abonnement
                  </dd>
                </div>
              </dl>
            )}

            <ul className='mt-4 space-y-2 text-sm text-muted-foreground'>
              <li className='flex items-start gap-2'>
                <LuMail className='mt-0.5 size-4 shrink-0 text-primary' />
                {summary?.emailSent && summary.clientEmail
                  ? `Un e-mail de confirmation vient d’être envoyé à ${summary.clientEmail}.`
                  : 'Un e-mail de confirmation vous est envoyé, et le rendez-vous apparaît dans votre espace.'}
              </li>
              <li className='flex items-start gap-2'>
                <LuBell className='mt-0.5 size-4 shrink-0 text-primary' />
                Des rappels vous sont envoyés 24 h et 1 h avant la consultation.
              </li>
            </ul>

            {summary?.meetLink && (
              <div className='mt-4'>
                <ButtonLink href={summary.meetLink} external>
                  <LuVideo /> Rejoindre la visioconférence
                </ButtonLink>
                <MeetLinkLine className='mt-2' link={summary.meetLink} />
              </div>
            )}

            <div className='mt-5 flex flex-wrap gap-3'>
              <ButtonLink href='/mon-espace?section=appointments'>
                Voir mes rendez-vous <LuArrowRight />
              </ButtonLink>
              {summary?.calendarUrl && (
                <ButtonLink
                  href={summary.calendarUrl}
                  variant='outline'
                  external
                >
                  <LuCalendarCheck /> Ajouter à l’agenda
                </ButtonLink>
              )}
              <ButtonLink href='/mon-espace' variant='ghost'>
                Retour à la synthèse
              </ButtonLink>
            </div>
          </div>
        </div>
      </Card>
    )
  }

  if (step.kind === 'need') {
    return (
      <Card>
        <StepDots active={0} />
        <Notice tone='info'>
          Cette consultation est incluse dans votre abonnement :{' '}
          <strong>
            il vous reste {space.allowance.remaining} sur{' '}
            {space.allowance.total}
          </strong>
          . Rien à payer — décrivez votre besoin, puis choisissez votre créneau.
        </Notice>

        <h2 className='text-lg font-semibold text-primary-deep'>
          {space.account.firstName
            ? `${space.account.firstName}, quelle est votre situation ?`
            : 'Quelle est votre situation ?'}
        </h2>

        <div className='mt-4 space-y-5'>
          <fieldset>
            <legend className='mb-2 text-sm font-medium text-primary-deep'>
              Type de consultation
            </legend>
            <div className='grid gap-2 sm:grid-cols-3'>
              {FORMATS.map(({ id, label, hint, Icon }) => (
                <label
                  key={id}
                  className={cx(
                    'flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition-colors',
                    format === id
                      ? 'border-primary bg-primary-soft'
                      : 'border-border bg-card hover:bg-primary-soft/60',
                  )}
                >
                  <input
                    type='radio'
                    name='book-format'
                    className='sr-only'
                    checked={format === id}
                    onChange={() => setFormat(id)}
                  />
                  <span className='grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary [&_svg]:size-4'>
                    <Icon />
                  </span>
                  <span className='min-w-0'>
                    <span className='block font-semibold text-primary-deep'>
                      {label}
                    </span>
                    <span className='block text-xs text-muted-foreground'>
                      {hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor='book-objet'
              className='mb-1.5 block text-sm font-medium text-primary-deep'
            >
              Objet de la consultation
            </label>
            <input
              id='book-objet'
              className={INPUT}
              value={objet}
              onChange={(e) => setObjet(e.target.value)}
              placeholder='Ex. : rupture de contrat de travail'
            />
            {errors.objet && (
              <p className='mt-1 text-xs text-destructive'>{errors.objet}</p>
            )}
          </div>

          <div>
            <label
              htmlFor='book-besoin'
              className='mb-1.5 block text-sm font-medium text-primary-deep'
            >
              Votre besoin
            </label>
            <textarea
              id='book-besoin'
              rows={6}
              value={besoin}
              onChange={(e) => setBesoin(e.target.value)}
              placeholder='Expliquez votre situation en quelques lignes. Ces informations sont couvertes par le secret professionnel.'
              className='w-full rounded-md border border-transparent bg-form-field px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring'
            />
            {errors.besoin && (
              <p className='mt-1 text-xs text-destructive'>{errors.besoin}</p>
            )}
          </div>

          <div>
            {files.length < MAX_ATTACHMENTS && (
              <label className='flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-sm text-muted-foreground hover:bg-primary-soft/60 [&_svg]:size-4'>
                <LuFileUp />
                {files.length
                  ? 'Ajouter un autre document'
                  : `Joindre vos documents (PDF, JPG, PNG — ${MAX_ATTACHMENT_MB} Mo max, ${MAX_ATTACHMENTS} fichiers)`}
                <input
                  type='file'
                  multiple
                  className='sr-only'
                  accept='application/pdf,image/jpeg,image/png'
                  onChange={(e) => {
                    onFiles(e.target.files)
                    // eslint-disable-next-line no-param-reassign
                    e.target.value = ''
                  }}
                />
              </label>
            )}
            {files.length > 0 && (
              <ul className='mt-2 space-y-1' aria-label='Documents joints'>
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${file.size}-${index}`}
                    className='flex items-center gap-2 rounded-lg bg-primary-soft px-3 py-2 text-sm'
                  >
                    <LuFile className='size-4 shrink-0 text-primary' />
                    <span className='min-w-0 flex-1 truncate'>{file.name}</span>
                    <span className='text-xs text-muted-foreground'>
                      {sizeLabel(file.size)}
                    </span>
                    <button
                      type='button'
                      aria-label={`Retirer ${file.name}`}
                      disabled={busy}
                      onClick={() =>
                        setFiles((current) =>
                          current.filter((_, i) => i !== index),
                        )
                      }
                      className='text-muted-foreground hover:text-destructive'
                    >
                      <LuX className='size-4' />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {fileError && (
              <p className='mt-1 text-xs text-destructive'>{fileError}</p>
            )}
          </div>

          {error && <Notice tone='error'>{error}</Notice>}
        </div>

        <div className='mt-6 flex justify-end'>
          <Button onClick={submitNeed} disabled={busy}>
            {busy ? 'Enregistrement…' : 'Continuer vers le créneau'}
            {!busy && <LuArrowRight />}
          </Button>
        </div>
      </Card>
    )
  }

  // step.kind === 'slot'
  return (
    <Card>
      <StepDots active={1} />
      <Notice tone='success'>
        <strong>Votre besoin est enregistré.</strong> Il ne reste qu’à choisir
        le jour et l’heure : le lien Google Meet vous est alors envoyé par
        e-mail et ajouté à votre espace.
      </Notice>

      <h2 className='text-lg font-semibold text-primary-deep'>
        {space.account.firstName
          ? `${space.account.firstName}, quand souhaitez-vous être reçu ?`
          : 'Quand souhaitez-vous être reçu ?'}
      </h2>

      <div className='mt-4'>
        {slotsLoading && (
          <p className='text-sm text-muted-foreground'>
            Chargement des créneaux…
          </p>
        )}
        {!slotsLoading && slots.length === 0 && (
          <Notice tone='warn'>
            <LuAlertTriangle className='mr-1 inline size-4' /> Aucun créneau
            disponible pour le moment. Votre demande est conservée dans « Mes
            rendez-vous » : revenez dans quelques jours, ou écrivez-nous à
            contact@qanoune.com.
          </Notice>
        )}
        {slots.length > 0 && (
          <>
            <SlotChooser slots={slots} value={startAt} onChange={setStartAt} />
            <p className='mt-3 text-xs text-muted-foreground'>
              Créneaux affichés à l’heure d’Alger, synchronisés avec l’agenda de
              l’équipe Qanoune.
            </p>
          </>
        )}

        {startAt && (
          <p className='mt-4 flex items-center gap-2 rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary-deep'>
            <LuCalendarCheck className='size-4 shrink-0' />
            <span>
              Votre créneau : <strong>{formatDateTime(startAt)}</strong> (heure
              d’Alger) — {step.info.durationMinutes} min.
            </span>
          </p>
        )}

        <ul className='mt-4 space-y-2 text-sm text-muted-foreground'>
          <li className='flex items-start gap-2'>
            <LuMail className='mt-0.5 size-4 shrink-0 text-primary' />
            Dès que vous confirmez, un e-mail de confirmation vous est envoyé.
          </li>
          <li className='flex items-start gap-2'>
            <LuBell className='mt-0.5 size-4 shrink-0 text-primary' />
            Des rappels vous sont envoyés 24 h et 1 h avant la consultation.
          </li>
        </ul>

        {error && (
          <div className='mt-4'>
            <Notice tone='error'>{error}</Notice>
          </div>
        )}
      </div>

      <div className='mt-6 flex flex-wrap items-center justify-between gap-3'>
        <ButtonLink href='/mon-espace?section=appointments' variant='ghost'>
          Je choisirai plus tard
        </ButtonLink>
        <Button onClick={confirmSlot} disabled={!startAt || busy}>
          {busy ? 'Réservation…' : 'Confirmer ce créneau'}
        </Button>
      </div>
    </Card>
  )
}

export default BookConsultation
