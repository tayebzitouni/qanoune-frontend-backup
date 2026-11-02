import Link from 'next/link'
import { useRouter } from 'next/router'
import React, {
  PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  LuArrowLeft,
  LuArrowRight,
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
import SpaceAPI, { AccountSpace } from '@/api/space.api'
import { flatCities, flatCountries } from '@/api/utils'
import {
  BOOKING_HORIZON_DAYS,
  formatDay,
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
import { useSession } from '@/components/session/SessionProvider'

import {
  PaysField,
  TelephoneField,
  VilleField,
  VilleOption,
} from './ContactFields'
import {
  ECONSULTATION_TYPE_ID,
  TYPES,
  WIZARD_STEPS,
  indicatifDe,
  isPaymentAvailableFor,
} from './data'
import { priceLabelsOf } from './pricing'
import Stepper from './Stepper'

/*
 * E-Consultation funnel: type → payment, and then — once the gateway has
 * confirmed — the need on /rendez-vous/besoin and the time on
 * /rendez-vous/creneau.
 *
 * Payment must be confirmed by the back end before either of those unlocks: a
 * client cannot reach them by guessing a URL, because the booking stays
 * `pending_payment` (and both public endpoints refuse it) until the gateway's
 * callback settles it. The need and the slot therefore cannot live inside this
 * component — they begin only once this funnel is already behind the payer.
 *
 * Design ported from the Qanoune Connect export; the data is real. The price
 * comes from the consultation type rather than from a constant here. The
 * availability is only read to refuse a payment when the diary is empty: the
 * slot itself is chosen two steps later, after the need.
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

/*
 * The page's hero and summary card show both prices side by side, in a fixed
 * order, from the same consultation type. Which of the two is CHARGED depends on
 * the client's country, which only this component tracks, and is shown on the
 * total.
 */
const newAttemptKey = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`

const Wizard = () => {
  const router = useRouter()
  const { session } = useSession()
  const [etape, setEtape] = useState(0)

  /*
   * Signed in as a client or a cabinet: the booking is tied to that space, so
   * the identity is never asked again, and a subscription that still covers
   * consultations pays for it. Anyone else books as a guest.
   */
  const member =
    session && ['CLIENT', 'PRO'].includes(session.accountType) ? session : null
  const [mine, setMine] = useState<AccountSpace | null>(null)
  const [emailTaken, setEmailTaken] = useState(false)

  const [offering, setOffering] = useState<ApiConsultationType | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  /** Only read to refuse a payment when nothing can be booked afterwards. */
  const [slots, setSlots] = useState<Slot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(true)

  const [format, setFormat] = useState('visio')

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
  // One key per booking attempt: a double click or a retry cannot book twice.
  const attemptKey = useRef(newAttemptKey())
  // Paying is accepting the terms: explicit, unticked boxes — one per document,
  // each on its own line, as the CGV say.
  const [consent, setConsent] = useState({
    cgu: false,
    cgv: false,
    privacy: false,
  })
  const acceptedLegal = consent.cgu && consent.cgv && consent.privacy
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (!member) {
      setMine(null)
      return undefined
    }
    let alive = true
    SpaceAPI.mine()
      .then((space) => {
        if (!alive) return
        setMine(space)
        const country = space.account.country?.trim()
        setGuest((current) => ({
          ...current,
          firstName: space.account.firstName,
          lastName: space.account.lastName,
          email: space.account.email ?? current.email,
          country: country || current.country,
        }))
        if (country) setIndicatif(indicatifDe(country))
      })
      .catch(() => alive && setMine(null))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member?.accountId])

  const hasCountry = Boolean(mine?.account.country?.trim())
  const covered = Boolean(member) && (mine?.allowance?.remaining ?? 0) > 0

  const checkEmail = async () => {
    if (member || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(guest.email.trim())) {
      setEmailTaken(false)
      return
    }
    setEmailTaken(await BookingAPI.emailHasAccount(guest.email.trim()))
  }

  const formatLabel = TYPES.find((t) => t.id === format)?.titre ?? ''
  const payable = isPaymentAvailableFor(guest.country)

  /*
   * Paying first means a client could pay for a consultation nobody can give.
   * The diary is read only to refuse that: no slot offered, no payment taken.
   */
  const nextOpening = groupByDay(slots)[0]?.slots[0] ?? null
  const noSlots = !slotsLoading && !loadError && slots.length === 0

  /*
   * The price shown follows the billing country, because the gateway does.
   *
   * A client in Algeria pays the dinar price through SATIM; everyone else the
   * euro price through Mollie. The button used to always show euros, so an
   * Algerian client read "Payer 29,00 €" and was then sent to a page asking for
   * 3 500 DA. The gateway rule itself stays the back end's — this only mirrors
   * which of the two prices to display.
   */
  const showDzd =
    guest.country.trim() === 'Algérie' && offering?.priceAmountDzd != null
  const prices = priceLabelsOf(offering)
  /*
   * Name the gateway the payer will actually land on, which follows the same
   * country rule as the price: SATIM in Algeria, Mollie everywhere else. It
   * said "Stripe" long after Stripe stopped taking these payments.
   */
  const gatewayName = showDzd ? 'SATIM' : 'Mollie'
  // What leaves the card, and the same tariff in the other currency.
  const priceLabel = showDzd && prices.dzd ? prices.dzd : prices.eur
  const altLabel = showDzd ? prices.eur : prices.dzd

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
    if (index === 1 && member) {
      return guest.country.trim() ? {} : { country: 'Choisissez votre pays' }
    }
    if (index === 1) return validateGuest(guest)
    return {}
  }

  const next = () => {
    const found = problemsFor(etape)
    setErrors(found)
    if (Object.keys(found).length) return
    setEtape(Math.min(etape + 1, WIZARD_STEPS - 1))
  }

  const retour = () => {
    if (etape === 0) {
      router.push('/service')
      return
    }
    setEtape(etape - 1)
  }

  /**
   * Record the request and send the payer to the gateway. The need and the
   * time are chosen afterwards, from the pages the payment returns to — the
   * format and the city are carried along in the link so the eventual note to
   * the juriste still opens with them.
   */
  const confirmer = async () => {
    const found = problemsFor(1)
    setErrors(found)
    if (Object.keys(found).length) {
      setEtape(1)
      return
    }
    if (emailTaken) return
    if (!offering) return
    if (!acceptedLegal) {
      setErrors({
        legal:
          'Cochez chacune des trois cases (CGU, CGV et politique de confidentialité) pour continuer.',
      })
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    const origin = window.location.origin
    const after = new URLSearchParams({ format, ville: ville.trim() })
    try {
      const held = member
        ? await BookingAPI.requestMine({
            idempotencyKey: attemptKey.current,
            useIncludedCredit: covered,
            consultationTypeId: offering.id,
            timezone: PRACTICE_ZONE,
            country: guest.country.trim(),
            returnUrl: `${origin}/rendez-vous/confirmation?${after.toString()}`,
            failUrl: `${origin}/rendez-vous/echec`,
          })
        : await BookingAPI.request({
            idempotencyKey: attemptKey.current,
            consultationTypeId: offering.id,
            timezone: PRACTICE_ZONE,
            firstName: guest.firstName.trim(),
            lastName: guest.lastName.trim(),
            email: guest.email.trim(),
            phone: guest.phone.trim()
              ? `${indicatif} ${guest.phone.trim()}`
              : undefined,
            country: guest.country.trim(),
            returnUrl: `${origin}/rendez-vous/confirmation?${after.toString()}`,
            failUrl: `${origin}/rendez-vous/echec`,
          })

      // Paid: the gateway's hosted page. Free: already confirmed, nothing to pay.
      if (held.redirectUrl) {
        window.location.assign(held.redirectUrl)
        return
      }

      // Nothing was owed (an included consultation): already paid, so straight
      // to describing the need.
      const token = held.slotToken ?? held.cancellationToken
      router.push(
        token
          ? `/rendez-vous/besoin?annulation=${encodeURIComponent(token)}&paye=0&${after.toString()}`
          : '/rendez-vous/confirmation',
      )
    } catch (e) {
      const failure = e as BookingError
      // The server answered: a new click is a new attempt. A network failure keeps
      // the key, so the retry cannot book twice.
      if (failure.status) attemptKey.current = newAttemptKey()
      // The server also refuses an address that already has a space.
      if (failure.status === 409 && /espace Qanoune/.test(failure.message)) {
        setEmailTaken(true)
      } else {
        setSubmitError(failure.message)
      }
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

      <Stepper active={etape} />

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
                  <span className='resa_type_price'>
                    {prices.eur}
                    {prices.dzd && (
                      <span className='resa_type_price_local'>
                        {prices.dzd}
                      </span>
                    )}
                  </span>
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
        <Step titre='Vos coordonnées et le paiement'>
          {member && (
            <p className='resa_alert is_info'>
              <LuVideo />
              <span>
                Réservation avec votre compte :{' '}
                <strong>
                  {[member.firstName, member.lastName]
                    .filter(Boolean)
                    .join(' ')}
                </strong>
                {member.email ? ` (${member.email})` : ''}. Vos informations
                sont déjà enregistrées : rien à ressaisir.
              </span>
            </p>
          )}
          {covered && mine && (
            <p className='resa_alert is_info'>
              <LuCreditCard />
              <span>
                <strong>Incluse dans votre abonnement.</strong> Il vous reste{' '}
                {mine.allowance.remaining} consultation
                {mine.allowance.remaining > 1 ? 's' : ''} sur{' '}
                {mine.allowance.total} : vous ne payez rien.
              </span>
            </p>
          )}
          <div className='resa_grid_2'>
            {!member && (
              <>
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
              </>
            )}
            {/*
              E-mail and Téléphone take the whole row, as in the export
              (sm:col-span-2). Without it the six fields paired up as
              (Prénom, Nom) (E-mail, Pays) (Ville, Téléphone): the address was
              squeezed into half a row beside a country selector, and Pays and
              Ville — which belong together — sat on different rows.
            */}
            {!member && (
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
                    onChange={(e) => {
                      setGuest({ ...guest, email: e.target.value })
                      setEmailTaken(false)
                    }}
                    onBlur={checkEmail}
                    placeholder='amine@exemple.com'
                  />
                  {errors.email && <p className='resa_error'>{errors.email}</p>}
                  {emailTaken && (
                    <p className='resa_alert' role='alert'>
                      <LuAlertTriangle />
                      <span>
                        <strong>
                          Cette adresse e-mail a déjà un espace Qanoune.
                        </strong>{' '}
                        <Link
                          href={`/login?next=${encodeURIComponent('/reservation')}`}
                        >
                          <a>Connectez-vous</a>
                        </Link>{' '}
                        pour réserver avec votre compte, ou utilisez une autre
                        adresse e-mail : un nouvel espace personnel sera alors
                        créé pour vous.
                      </span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {(!member || !hasCountry) && (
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
            )}
            <VilleField
              value={ville}
              onChange={setVille}
              country={guest.country}
              cities={cities}
            />
            {!member && (
              <div className='resa_grid_wide'>
                <TelephoneField
                  indicatif={indicatif}
                  onIndicatifChange={setIndicatif}
                  value={guest.phone}
                  onChange={(v) => setGuest({ ...guest, phone: v })}
                />
              </div>
            )}
          </div>

          {!payable && !covered && (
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
              <Row label='Votre besoin' value='À décrire après le paiement' />
              <Row label='Créneau' value='À choisir après votre besoin' />
              <Row
                label='Localisation'
                value={[ville, guest.country].filter(Boolean).join(', ')}
              />
            </dl>
            <hr className='resa_sep is_sm' />
            <div className='resa_total'>
              <span className='resa_total_label'>Total</span>
              <span className='resa_price'>
                {covered ? 'Incluse dans votre abonnement' : priceLabel}
              </span>
            </div>
            {!covered && altLabel && (
              <p className='resa_total_alt'>
                {showDzd ? 'Tarif international' : 'Tarif en dinars'} :{' '}
                {altLabel}
              </p>
            )}
          </div>

          {!covered && (
            <div className='resa_paybox'>
              <p className='resa_paybox_title'>
                <LuCreditCard /> Paiement sécurisé par {gatewayName}
              </p>
              <p className='resa_paybox_note'>
                {showDzd
                  ? 'Vous serez redirigé vers la page de paiement SATIM, où vous payez par carte CIB ou Edahabia.'
                  : 'Vous serez redirigé vers la page de paiement Mollie.'}{' '}
                Une fois le paiement confirmé, vous décrirez votre besoin puis
                choisirez le jour et l’heure de votre consultation : le lien
                Google Meet vous est alors envoyé par e-mail et ajouté à votre
                espace client, avec des rappels avant le rendez-vous.
              </p>
              {nextOpening && (
                <p className='resa_paybox_note'>
                  Prochain créneau disponible :{' '}
                  <strong>
                    {formatDay(nextOpening.start)} à{' '}
                    {formatTime(nextOpening.start)}
                  </strong>
                  .
                </p>
              )}
            </div>
          )}

          <div className='resa_consent'>
            <label className='resa_consent_check'>
              <input
                type='checkbox'
                checked={consent.cgu}
                onChange={(e) => {
                  setConsent({ ...consent, cgu: e.target.checked })
                  setErrors({ ...errors, legal: '' })
                }}
              />
              <span>
                J&apos;accepte les{' '}
                <Link href='/cgu'>
                  <a target='_blank' rel='noopener noreferrer'>
                    conditions générales d&apos;utilisation
                  </a>
                </Link>
                .
              </span>
            </label>
            <label className='resa_consent_check'>
              <input
                type='checkbox'
                checked={consent.cgv}
                onChange={(e) => {
                  setConsent({ ...consent, cgv: e.target.checked })
                  setErrors({ ...errors, legal: '' })
                }}
              />
              <span>
                J&apos;accepte les{' '}
                <Link href='/cgv'>
                  <a target='_blank' rel='noopener noreferrer'>
                    conditions générales de vente
                  </a>
                </Link>
                .
              </span>
            </label>
            <label className='resa_consent_check'>
              <input
                type='checkbox'
                checked={consent.privacy}
                onChange={(e) => {
                  setConsent({ ...consent, privacy: e.target.checked })
                  setErrors({ ...errors, legal: '' })
                }}
              />
              <span>
                J&apos;accepte la{' '}
                <Link href='/confidentialite'>
                  <a target='_blank' rel='noopener noreferrer'>
                    politique de confidentialité
                  </a>
                </Link>
                .
              </span>
            </label>
            {errors.legal && <p className='resa_error'>{errors.legal}</p>}
          </div>

          {noSlots && (
            <p className='resa_alert'>
              <LuAlertTriangle /> Aucun créneau disponible pour le moment : le
              paiement est suspendu. Réessayez dans quelques jours.
            </p>
          )}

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
        {etape < WIZARD_STEPS - 1 ? (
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
            disabled={
              submitting ||
              (!payable && !covered) ||
              noSlots ||
              slotsLoading ||
              emailTaken
            }
          >
            {submitting
              ? 'Réservation…'
              : covered
                ? 'Réserver ma consultation'
                : `Payer ${priceLabel}`}
          </button>
        )}
      </div>
    </div>
  )
}

export default Wizard
