import { useRouter } from 'next/router'
import React, {
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from 'react'
import {
  LuArrowLeft,
  LuArrowRight,
  LuChevronLeft,
  LuChevronRight,
  LuCreditCard,
  LuFileUp,
  LuPhone,
  LuAlertTriangle,
  LuRefreshCw,
  LuVideo,
} from 'react-icons/lu'

import api from '@/api'
import BookingAPI, { BookingError } from '@/api/booking.api'
import {
  ConsultationType as ApiConsultationType,
  Slot,
} from '@/api/models/booking'
import { FlatCountry } from '@/api/models/common'
import { flatCities, flatCountries } from '@/api/utils'
import {
  BOOKING_HORIZON_DAYS,
  dayOfMonth,
  dayStrip,
  formatDay,
  formatPrice,
  formatTime,
  groupByDay,
  mondayOfWeek,
  PRACTICE_ZONE,
  WEEK_STRIP_DAYS,
  weekdayShort,
} from '@/components/Booking/format'
import {
  COUNTRIES,
  GuestDetails,
  emptyGuest,
  validateGuest,
} from '@/components/Booking/GuestDetailsForm'
import NoteBubble from '@/components/Qanoune/NoteBubble'

import {
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_MB,
  describeFiles,
  rejectFiles,
} from './attachments'
import {
  PaysField,
  TelephoneField,
  VilleField,
  VilleOption,
} from './ContactFields'
import {
  ECONSULTATION_TYPE_ID,
  ETAPES,
  PRIX_INDICATIF,
  TYPES,
  indicatifDe,
  isPaymentAvailableFor,
} from './data'

/*
 * 4-step E-Consultation funnel.
 *
 * Design ported from the Qanoune Connect export; the data is real. Availability
 * comes from /appointments/availability against the platform diary (no
 * professional — the cabinet is chosen later by the orientation workflow), and
 * the price from the consultation type rather than from a constant here.
 *
 * The order on submit is hold → attach → pay, which is what lets documents hang
 * off a booking that already exists instead of a staging area nobody sweeps.
 */

const ICONS: Record<string, React.ComponentType> = {
  visio: LuVideo,
  tel: LuPhone,
  ecrit: LuFileUp,
}

const DAY_MS = 24 * 60 * 60 * 1000

const Step = (props: PropsWithChildren<{ titre: string }>) => (
  <div className='resa_step'>
    <h2>{props.titre}</h2>
    <div className='resa_step_body'>{props.children}</div>
  </div>
)

const Row = (props: { label: string; value: string }) => (
  <div className='resa_row'>
    <dt>{props.label}</dt>
    <dd>{props.value}</dd>
  </div>
)

type WizardProps = {
  /**
   * Reports the price actually being offered, so the page's hero and summary
   * card show the same figure. Which of the two prices applies depends on the
   * client's country, which only this component tracks.
   */
  onPriceChange?: (label: string) => void
}

const Wizard = ({ onPriceChange }: WizardProps) => {
  const router = useRouter()
  const [etape, setEtape] = useState(0)

  const [offering, setOffering] = useState<ApiConsultationType | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [slots, setSlots] = useState<Slot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(true)
  const [dayKey, setDayKey] = useState<string | null>(null)
  /** Monday of the week the strip is showing. */
  const [weekStart, setWeekStart] = useState<string | null>(null)
  const [startAt, setStartAt] = useState<string | null>(null)

  const [format, setFormat] = useState('visio')
  const [objet, setObjet] = useState('')
  const [besoin, setBesoin] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState<string | null>(null)

  const [guest, setGuest] = useState<GuestDetails>(emptyGuest)
  const [ville, setVille] = useState('')
  const [indicatif, setIndicatif] = useState(indicatifDe('Algérie'))
  const [errors, setErrors] = useState<Record<string, string>>({})

  /**
   * Real countries and cities (GET /countries, the same source the Annuaire
   * and signup use), so Ville depends on Pays here too instead of being free
   * text. COUNTRIES (static) is kept as the Pays options until this resolves
   * and as a fallback if it fails, so the field is never empty.
   */
  /*
   * Start with Qanoune's maintained country/city catalogue. The staging API
   * can be temporarily unavailable or lag behind the frontend (Belgium was
   * missing there during review); falling back to an empty list turned Ville
   * back into a text box. API values are merged in when they arrive, while the
   * catalogue guarantees that supported countries, including Belgique, always
   * keep a real city selector.
   */
  const [countries, setCountries] = useState<FlatCountry[]>(flatCountries)
  const [cities, setCities] = useState<VilleOption[]>(flatCities)
  useEffect(() => {
    let cancelled = false
    api
      .getCountries()
      .then((res) => {
        if (cancelled) return
        setCountries(
          Array.from(
            new Map(
              [...res.countries, ...flatCountries].map((country) => [
                country.displayName,
                country,
              ]),
            ).values(),
          ),
        )
        setCities(
          Array.from(
            new Map(
              [...(res.cities as VilleOption[]), ...flatCities].map((city) => [
                `${city.country}:${city.displayName}`,
                city,
              ]),
            ).values(),
          ),
        )
      })
      .catch(() => {
        // The maintained catalogue remains available; no text-box regression.
      })
    return () => {
      cancelled = true
    }
  }, [])
  const countryOptions = [
    ...countries.map((c) => c.displayName),
    ...COUNTRIES.filter(
      (name) =>
        name !== 'Autre pays' &&
        !countries.some((country) => country.displayName === name),
    ),
    'Autre pays',
  ]

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const formatLabel = TYPES.find((t) => t.id === format)?.titre ?? ''
  const days = groupByDay(slots)
  const currentDay = days.find((d) => d.day === dayKey) ?? null
  const payable = isPaymentAvailableFor(guest.country)

  /*
   * The week strip: Monday to Saturday, paged by the arrows.
   *
   * Every slot for the whole bookable window is already in hand from one
   * request, so paging is local — no fetch per week, and no spinner between
   * them.
   *
   * Which weeks the arrows offer is derived from the days that actually have
   * slots rather than from a horizon constant. The server caps how far ahead it
   * will sell (BOOKING_LAST_DAY), and duplicating that number here is how the
   * two would drift apart.
   */
  const openDays = days.map((d) => d.day)
  const shownWeek =
    weekStart ?? (openDays[0] ? mondayOfWeek(openDays[0]) : null)

  const weekDays = shownWeek
    ? dayStrip(shownWeek, WEEK_STRIP_DAYS).map((key) => ({
        key,
        slots: days.find((d) => d.day === key)?.slots ?? [],
      }))
    : []

  const weekEnd = weekDays.length ? weekDays[weekDays.length - 1].key : null

  // openDays is ascending, so the last one before this week is the nearest.
  const earlierOpen = shownWeek
    ? [...openDays].reverse().find((d) => d < shownWeek)
    : undefined
  const previousWeek = earlierOpen ? mondayOfWeek(earlierOpen) : null

  const laterOpen = weekEnd ? openDays.find((d) => d > weekEnd) : undefined
  const nextWeek = laterOpen ? mondayOfWeek(laterOpen) : null

  const weekLabel =
    weekDays.length && weekEnd
      ? `${formatDay(`${weekDays[0].key}T12:00:00Z`)} — ${formatDay(
          `${weekEnd}T12:00:00Z`,
        )}`
      : ''

  /*
   * The price shown follows the billing country, because the gateway does.
   *
   * A client in Algeria pays the dinar price through SATIM; everyone else the
   * euro price through Mollie. The button used to always show euros, so an
   * Algerian client read "Payer 29,00 €" and was then sent to a page asking for
   * 8 000 DA. The gateway rule itself stays the back end's — this only mirrors
   * which of the two prices to display.
   */
  const showDzd =
    guest.country.trim() === 'Algérie' && offering?.priceAmountDzd != null
  /*
   * Name the gateway the payer will actually land on, which follows the same
   * country rule as the price: SATIM in Algeria, Mollie everywhere else. It
   * said "Stripe" long after Stripe stopped taking these payments.
   */
  const gatewayName = showDzd ? 'SATIM' : 'Mollie'
  const priceLabel = offering
    ? showDzd
      ? formatPrice(offering.priceAmountDzd as number, 'DZD')
      : formatPrice(offering.priceAmount, offering.currency)
    : `${PRIX_INDICATIF} €`

  // Keep the page (hero + summary card) on the same figure as the wizard.
  useEffect(() => {
    onPriceChange?.(priceLabel)
  }, [priceLabel, onPriceChange])

  /** The offering, then its availability over the bookable window. */
  const loadSlots = useCallback((consultationTypeId: string) => {
    const now = new Date()
    setSlotsLoading(true)

    BookingAPI.getAvailability({
      consultationTypeId,
      from: now,
      to: new Date(now.getTime() + BOOKING_HORIZON_DAYS * DAY_MS),
    })
      .then((found) => {
        setSlots(found)
        // Land on the first day that has something rather than on today, which
        // may already be over and reads as "nothing available".
        const first = groupByDay(found)[0]
        setDayKey(first ? first.day : null)
        // Jump the strip to the week that actually has the first opening.
        setWeekStart(first ? mondayOfWeek(first.day) : null)
      })
      .catch((e) => setLoadError((e as BookingError).message))
      .finally(() => setSlotsLoading(false))
  }, [])

  useEffect(() => {
    let cancelled = false

    setLoadError(null)
    setSlotsLoading(true)

    BookingAPI.getConsultationTypes()
      .then((list) => {
        if (cancelled) return
        // By id, not by position: the platform also carries other offerings.
        const found = list.find((t) => t.id === ECONSULTATION_TYPE_ID)
        if (!found) {
          setLoadError(
            'L’E-Consultation n’est pas disponible pour le moment. Merci de réessayer plus tard.',
          )
          setSlotsLoading(false)
          return
        }
        setOffering(found)
        loadSlots(found.id)
      })
      .catch((e) => {
        if (cancelled) return
        setLoadError((e as BookingError).message)
        setSlotsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [loadSlots, reloadKey])

  /** What must be true before leaving each step. */
  const problemsFor = (index: number): Record<string, string> => {
    if (index === 1 && !startAt) {
      return { creneau: 'Choisissez un créneau' }
    }
    if (index === 2) {
      const found: Record<string, string> = {}
      if (!objet.trim()) found.objet = 'Objet requis'
      if (!besoin.trim()) found.besoin = 'Décrivez votre besoin'
      return found
    }
    if (index === 3) return validateGuest(guest)
    return {}
  }

  const next = () => {
    const found = problemsFor(etape)
    setErrors(found)
    if (Object.keys(found).length) return
    setEtape(Math.min(etape + 1, ETAPES.length - 1))
  }

  const retour = () => {
    if (etape === 0) {
      router.push('/service')
      return
    }
    setEtape(etape - 1)
  }

  const onFiles = (chosen: FileList | null) => {
    if (!chosen) return
    const picked = Array.from(chosen)
    const refusal = rejectFiles([...files, ...picked])
    if (refusal) {
      setFileError(refusal)
      return
    }
    setFileError(null)
    setFiles((current) => [...current, ...picked])
  }

  /**
   * Hold the slot, attach the documents, then send the payer to the gateway.
   *
   * A failed upload does not undo the booking: the slot is held and the client
   * can still pay, so it is reported rather than treated as fatal.
   */
  const confirmer = async () => {
    const found = validateGuest(guest)
    setErrors(found)
    if (Object.keys(found).length) {
      setEtape(3)
      return
    }
    if (!offering || !startAt) return

    setSubmitting(true)
    setSubmitError(null)

    const origin = window.location.origin
    try {
      const held = await BookingAPI.book({
        consultationTypeId: offering.id,
        startAt,
        timezone: PRACTICE_ZONE,
        firstName: guest.firstName.trim(),
        lastName: guest.lastName.trim(),
        email: guest.email.trim(),
        phone: guest.phone.trim()
          ? `${indicatif} ${guest.phone.trim()}`
          : undefined,
        country: guest.country.trim(),
        subject: objet.trim(),
        // The format is a preference the schema has no column for, so it is
        // stated at the top of the note the juriste reads.
        clientNote: [
          `Format souhaité : ${formatLabel}`,
          ville.trim() ? `Ville : ${ville.trim()}` : null,
          '',
          besoin.trim(),
        ]
          .filter((line) => line !== null)
          .join('\n'),
        returnUrl: `${origin}/rendez-vous/confirmation`,
        failUrl: `${origin}/rendez-vous/echec`,
      })

      if (files.length) {
        try {
          await BookingAPI.uploadAttachments({
            appointmentId: held.appointment.id,
            token: held.cancellationToken ?? '',
            files,
          })
        } catch (e) {
          setSubmitError(
            `Le rendez-vous est réservé, mais vos pièces jointes n’ont pas été envoyées : ${
              (e as BookingError).message
            }`,
          )
        }
      }

      // Paid: the gateway's hosted page. Free: already confirmed, nothing to pay.
      if (held.redirectUrl) {
        window.location.assign(held.redirectUrl)
        return
      }

      const token = held.cancellationToken
        ? `&annulation=${encodeURIComponent(held.cancellationToken)}`
        : ''
      router.push(
        `/rendez-vous/confirmation?rdv=${held.appointment.id}${token}`,
      )
    } catch (e) {
      const err = e as BookingError
      // Someone took the slot while they were deciding. Send them back to the
      // calendar rather than leaving a summary that is no longer true.
      if (err.status === 409) {
        setStartAt(null)
        setEtape(1)
        if (offering) loadSlots(offering.id)
      }
      setSubmitError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className='resa_card is_wizard'>
      {loadError && (
        <div className='resa_alert resa_load_alert'>
          <LuAlertTriangle />
          <span>
            <strong>Agenda momentanément indisponible.</strong>
            {loadError}. Vous pouvez consulter le formulaire ci-dessous et
            réessayer sans perdre votre choix.
          </span>
          <button
            type='button'
            className='qa_btn is_outline'
            onClick={() => setReloadKey((key) => key + 1)}
          >
            <LuRefreshCw /> Réessayer
          </button>
        </div>
      )}

      <div className='resa_steps'>
        {ETAPES.map((e, i) => (
          <span key={e} className={i <= etape ? 'is_active' : undefined}>
            {i + 1}. {e}
          </span>
        ))}
      </div>
      <div
        className='resa_progress'
        role='progressbar'
        aria-valuemin={1}
        aria-valuemax={ETAPES.length}
        aria-valuenow={etape + 1}
      >
        <div
          className='resa_progress_bar'
          style={{ width: `${((etape + 1) / ETAPES.length) * 100}%` }}
        />
      </div>

      {etape === 0 && (
        <Step titre='Quel type de consultation souhaitez-vous ?'>
          <div className='resa_types' role='radiogroup'>
            {TYPES.map((t) => {
              const Icon = ICONS[t.id]
              return (
                <label
                  key={t.id}
                  className={`resa_type${format === t.id ? ' is_selected' : ''}`}
                >
                  <input
                    type='radio'
                    name='consultation_format'
                    value={t.id}
                    checked={format === t.id}
                    onChange={() => setFormat(t.id)}
                  />
                  <span className='resa_radio' aria-hidden='true' />
                  <Icon />
                  <span className='resa_type_text'>
                    <span className='resa_type_title'>{t.titre}</span>
                    <span className='resa_type_desc'>{t.desc}</span>
                  </span>
                  <span className='resa_type_price'>{priceLabel}</span>
                </label>
              )
            })}
          </div>

          <NoteBubble className='has_gap'>
            L&apos;e-consultation est payante et se déroule avec l&apos;équipe
            interne Qanoune, pas avec un cabinet référencé. Elle sert à
            qualifier votre problématique afin de mieux la comprendre, de
            faciliter le solutionnement de votre problème et d&apos;éviter le
            mauvais interlocuteur. Elle ne remplace pas l&apos;avis d&apos;un
            professionnel.
          </NoteBubble>
        </Step>
      )}

      {etape === 1 && (
        <Step titre='Choisissez votre créneau'>
          {slotsLoading && (
            <p className='resa_hint'>Chargement des créneaux…</p>
          )}

          {!slotsLoading && !days.length && (
            <p className='resa_alert'>
              <LuAlertTriangle /> Aucun créneau disponible pour le moment.
              Réessayez dans quelques jours.
            </p>
          )}

          {!slotsLoading && days.length > 0 && (
            <>
              <div className='resa_week'>
                <button
                  type='button'
                  className='resa_week_nav'
                  aria-label='Semaine précédente'
                  disabled={!previousWeek}
                  onClick={() => previousWeek && setWeekStart(previousWeek)}
                >
                  <LuChevronLeft />
                </button>

                <div className='resa_days'>
                  {weekDays.map((d) => (
                    <button
                      key={d.key}
                      type='button'
                      className={`resa_day${d.key === dayKey ? ' is_selected' : ''}`}
                      // A day the team does not work, or one already past, is
                      // shown greyed rather than hidden: a gap in a Monday-to-
                      // Saturday row reads as a bug, an empty column reads as
                      // "nothing that day".
                      disabled={!d.slots.length}
                      onClick={() => {
                        setDayKey(d.key)
                        setStartAt(null)
                      }}
                    >
                      <b>{weekdayShort(d.key)}</b>
                      <span>{dayOfMonth(d.key)}</span>
                    </button>
                  ))}
                </div>

                <button
                  type='button'
                  className='resa_week_nav'
                  aria-label='Semaine suivante'
                  disabled={!nextWeek}
                  onClick={() => nextWeek && setWeekStart(nextWeek)}
                >
                  <LuChevronRight />
                </button>
              </div>

              <p className='resa_week_label'>{weekLabel}</p>

              <div className='resa_hours'>
                {currentDay?.slots.map((s) => (
                  <button
                    key={s.start}
                    type='button'
                    className={`resa_hour${
                      startAt === s.start ? ' is_selected' : ''
                    }`}
                    onClick={() => setStartAt(s.start)}
                  >
                    {formatTime(s.start)}
                  </button>
                ))}
              </div>

              {errors.creneau && <p className='resa_error'>{errors.creneau}</p>}

              <p className='resa_hint'>
                Créneaux affichés à l’heure d’Alger, synchronisés avec l’agenda
                de l’équipe Qanoune.
              </p>
            </>
          )}
        </Step>
      )}

      {etape === 2 && (
        <Step titre='Décrivez votre situation'>
          <div className='resa_field'>
            <label className='resa_label' htmlFor='objet'>
              Objet de la consultation
            </label>
            <input
              id='objet'
              className='resa_input'
              value={objet}
              onChange={(e) => setObjet(e.target.value)}
              placeholder='Ex. : rupture de contrat de travail'
            />
            {errors.objet && <p className='resa_error'>{errors.objet}</p>}
          </div>
          <div className='resa_field'>
            <label className='resa_label' htmlFor='detail'>
              Votre besoin
            </label>
            <textarea
              id='detail'
              className='resa_textarea'
              rows={6}
              value={besoin}
              onChange={(e) => setBesoin(e.target.value)}
              placeholder='Expliquez votre situation en quelques lignes. Ces informations sont couvertes par le secret professionnel.'
            />
            {errors.besoin && <p className='resa_error'>{errors.besoin}</p>}
          </div>

          <label className='resa_dropzone'>
            <LuFileUp /> Joindre vos documents (PDF, JPG, PNG —{' '}
            {MAX_ATTACHMENT_MB} Mo max, {MAX_ATTACHMENTS} fichiers)
            <input
              type='file'
              multiple
              accept='application/pdf,image/jpeg,image/png'
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>

          {files.length > 0 && (
            <p className='resa_hint'>{describeFiles(files)}</p>
          )}
          {fileError && <p className='resa_error'>{fileError}</p>}
        </Step>
      )}

      {etape === 3 && (
        <Step titre='Vos coordonnées'>
          <div className='resa_grid_2'>
            <div className='resa_field'>
              <label className='resa_label' htmlFor='prenom'>
                Prénom
              </label>
              <input
                id='prenom'
                className='resa_input'
                value={guest.firstName}
                onChange={(e) =>
                  setGuest({ ...guest, firstName: e.target.value })
                }
                placeholder='Amine'
              />
              {errors.firstName && (
                <p className='resa_error'>{errors.firstName}</p>
              )}
            </div>
            <div className='resa_field'>
              <label className='resa_label' htmlFor='nom'>
                Nom
              </label>
              <input
                id='nom'
                className='resa_input'
                value={guest.lastName}
                onChange={(e) =>
                  setGuest({ ...guest, lastName: e.target.value })
                }
                placeholder='Belkhir'
              />
              {errors.lastName && (
                <p className='resa_error'>{errors.lastName}</p>
              )}
            </div>
            {/*
              E-mail and Téléphone take the whole row, as in the export
              (sm:col-span-2). Without it the six fields paired up as
              (Prénom, Nom) (E-mail, Pays) (Ville, Téléphone): the address was
              squeezed into half a row beside a country selector, and Pays and
              Ville — which belong together — sat on different rows.
            */}
            <div className='resa_grid_wide'>
              <div className='resa_field'>
                <label className='resa_label' htmlFor='email'>
                  E-mail
                </label>
                <input
                  id='email'
                  className='resa_input'
                  type='email'
                  value={guest.email}
                  onChange={(e) =>
                    setGuest({ ...guest, email: e.target.value })
                  }
                  placeholder='amine@exemple.com'
                />
                {errors.email && <p className='resa_error'>{errors.email}</p>}
              </div>
            </div>

            <PaysField
              value={guest.country}
              options={countryOptions}
              onChange={(v) => {
                setGuest({ ...guest, country: v })
                setIndicatif(indicatifDe(v))
                // A city from the previous country would not exist in the
                // new one's list, so it cannot be carried over.
                setVille('')
              }}
            />
            <VilleField
              value={ville}
              onChange={setVille}
              country={guest.country}
              cities={cities}
            />
            <div className='resa_grid_wide'>
              <TelephoneField
                indicatif={indicatif}
                onIndicatifChange={setIndicatif}
                value={guest.phone}
                onChange={(v) => setGuest({ ...guest, phone: v })}
              />
            </div>
          </div>

          {!payable && (
            <p className='resa_alert'>
              <LuAlertTriangle /> Le paiement depuis l’Algérie n’est pas encore
              disponible pour ce service. Choisissez un autre pays de
              facturation, ou contactez-nous pour être recontacté.
            </p>
          )}

          <div className='resa_recap'>
            <p className='resa_recap_title'>Récapitulatif</p>
            <dl>
              <Row
                label='Prestation'
                value={offering?.name ?? 'E-Consultation'}
              />
              <Row label='Format' value={formatLabel} />
              <Row
                label='Créneau'
                value={
                  startAt
                    ? `${formatDay(startAt)} à ${formatTime(startAt)}`
                    : 'À choisir'
                }
              />
              <Row
                label='Localisation'
                value={[ville, guest.country].filter(Boolean).join(', ')}
              />
              {files.length > 0 && (
                <Row label='Pièces jointes' value={`${files.length}`} />
              )}
            </dl>
            <hr className='resa_sep is_sm' />
            <div className='resa_total'>
              <span className='resa_total_label'>Total</span>
              <span className='resa_price'>{priceLabel}</span>
            </div>
          </div>

          <div className='resa_paybox'>
            <p className='resa_paybox_title'>
              <LuCreditCard /> Paiement sécurisé par {gatewayName}
            </p>
            <p className='resa_paybox_note'>
              {showDzd
                ? 'Vous serez redirigé vers la page de paiement SATIM, où vous payez par carte CIB ou Edahabia.'
                : 'Vous serez redirigé vers la page de paiement Mollie.'}{' '}
              Le lien de visioconférence et l’invitation sont envoyés par e-mail
              dès la confirmation du paiement.
            </p>
          </div>

          {submitError && <p className='resa_error'>{submitError}</p>}
        </Step>
      )}

      <hr className='resa_sep' />

      <div className='resa_actions'>
        <button
          type='button'
          className='qa_btn is_ghost'
          onClick={retour}
          disabled={submitting}
        >
          <LuArrowLeft /> {etape === 0 ? 'Annuler' : 'Retour'}
        </button>
        {etape < ETAPES.length - 1 ? (
          <button
            type='button'
            className='qa_btn is_primary'
            onClick={next}
            disabled={!offering || Boolean(loadError)}
          >
            Continuer <LuArrowRight />
          </button>
        ) : (
          <button
            type='button'
            className='qa_btn is_primary'
            onClick={confirmer}
            disabled={submitting || !payable || !startAt}
          >
            {submitting ? 'Réservation…' : `Payer ${priceLabel} et confirmer`}
          </button>
        )}
      </div>
    </div>
  )
}

export default Wizard
