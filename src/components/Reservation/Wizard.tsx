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
  LuCreditCard,
  LuFileUp,
  LuPhone,
  LuAlertTriangle,
  LuVideo,
} from 'react-icons/lu'

import BookingAPI, { BookingError } from '@/api/booking.api'
import {
  ConsultationType as ApiConsultationType,
  Slot,
} from '@/api/models/booking'
import {
  BOOKING_HORIZON_DAYS,
  formatDay,
  formatPrice,
  formatTime,
  groupByDay,
  PRACTICE_ZONE,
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
import { PaysField, TelephoneField, VilleField } from './ContactFields'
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

const Wizard = () => {
  const router = useRouter()
  const [etape, setEtape] = useState(0)

  const [offering, setOffering] = useState<ApiConsultationType | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [slots, setSlots] = useState<Slot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(true)
  const [dayKey, setDayKey] = useState<string | null>(null)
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

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const formatLabel = TYPES.find((t) => t.id === format)?.titre ?? ''
  const days = groupByDay(slots)
  const currentDay = days.find((d) => d.day === dayKey) ?? days[0] ?? null
  const payable = isPaymentAvailableFor(guest.country)

  const priceLabel = offering
    ? formatPrice(offering.priceAmount, offering.currency)
    : `${PRIX_INDICATIF} €`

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
      })
      .catch((e) => setLoadError((e as BookingError).message))
      .finally(() => setSlotsLoading(false))
  }, [])

  useEffect(() => {
    let cancelled = false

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
  }, [loadSlots])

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
      router.push('/offre-de-service')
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
   * Hold the slot, attach the documents, then send the payer to Stripe.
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

      // Paid: Stripe Checkout. Free: already confirmed, nothing to pay.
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

  if (loadError) {
    return (
      <div className='resa_card is_wizard'>
        <p className='resa_alert'>
          <LuAlertTriangle /> {loadError}
        </p>
      </div>
    )
  }

  return (
    <div className='resa_card is_wizard'>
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
            L&apos;e-consultation se déroule avec l&apos;équipe Qanoune, pas
            avec un cabinet. Elle sert à qualifier votre besoin puis à vous
            orienter vers le professionnel adapté.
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
              <div className='resa_days'>
                {days.map((d) => (
                  <button
                    key={d.day}
                    type='button'
                    className={`resa_day${
                      currentDay?.day === d.day ? ' is_selected' : ''
                    }`}
                    onClick={() => {
                      setDayKey(d.day)
                      setStartAt(null)
                    }}
                  >
                    <b>{formatDay(d.slots[0].start).split(' ')[0]}</b>
                    <span>{d.label.replace(/^\S+\s/, '')}</span>
                  </button>
                ))}
              </div>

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
            <div className='resa_field'>
              <label className='resa_label' htmlFor='email'>
                E-mail
              </label>
              <input
                id='email'
                className='resa_input'
                type='email'
                value={guest.email}
                onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                placeholder='amine@exemple.com'
              />
              {errors.email && <p className='resa_error'>{errors.email}</p>}
            </div>

            <PaysField
              value={guest.country}
              options={COUNTRIES}
              onChange={(v) => {
                setGuest({ ...guest, country: v })
                setIndicatif(indicatifDe(v))
              }}
            />
            <VilleField value={ville} onChange={setVille} />
            <TelephoneField
              indicatif={indicatif}
              onIndicatifChange={setIndicatif}
              value={guest.phone}
              onChange={(v) => setGuest({ ...guest, phone: v })}
            />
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
              <LuCreditCard /> Paiement sécurisé par Stripe
            </p>
            <p className='resa_paybox_note'>
              Vous serez redirigé vers la page de paiement Stripe. Le lien de
              visioconférence et l’invitation sont envoyés par e-mail dès la
              confirmation du paiement.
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
          <button type='button' className='qa_btn is_primary' onClick={next}>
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
