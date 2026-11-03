import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useMemo, useState } from 'react'
import {
  LuArrowLeft,
  LuCalendarCheck,
  LuCheckCircle,
  LuClock,
  LuCreditCard,
  LuTag,
  LuVideo,
} from 'react-icons/lu'

import { BookingError } from '@/api/booking.api'
import EventRegistrationAPI, {
  PaymentCurrency,
  RegistrationForm,
  RegistrationView,
} from '@/api/eventRegistration.api'
import { clientSignupHref } from '@/components/Annuaire/messaging'
import { signInHref, useSession } from '@/components/session/SessionProvider'

import {
  asideState,
  METHOD_LABELS,
  startingCurrency,
  submitLabel,
} from './eventPageRules'
import {
  dayLabel,
  initialsOf,
  isPaid,
  kindOf,
  LibraryItem,
  PROGRAMME_LABELS,
  priceLabel,
  timeRangeLabel,
} from './library'

/*
 * The page of an event, as the design draws it: a hero with the programme, the
 * title and the summary; the practical information and the speaker on the left; and
 * on the right the box where a visitor registers.
 *
 *  - a free event: one button, and the visitor is registered;
 *  - a paid event: before "Payer", the visitor chooses how to pay: in dinars (card
 *    CIB / Edahabia, through SATIM) or in euros (bank card, through Mollie). The
 *    button then takes them to the payment page of that gateway, and once the
 *    payment is confirmed they are registered and sent the event's Meet link;
 *  - a visitor who is not signed in is taken to open an account once (the same form
 *    as for writing to a cabinet) and comes back here, ready to register.
 *
 * The price shown is only a display: the server sets the price from the event and
 * the gateway from the currency chosen, and nothing here sends an amount.
 */

const MeetBlock = ({ registration }: { registration: RegistrationView }) => (
  <div className='ev_meet'>
    {registration.meetLink ? (
      <>
        <a
          className='ev_btn'
          href={registration.meetLink}
          target='_blank'
          rel='noopener noreferrer'
        >
          <LuVideo aria-hidden='true' /> Rejoindre sur Google Meet
        </a>
        <p className='ev_note'>
          Le même lien est envoyé par e-mail à tous les inscrits.
        </p>
      </>
    ) : (
      <p className='ev_note'>
        Le lien de connexion vous est envoyé par e-mail et apparaîtra ici dès
        qu’il est prêt.
      </p>
    )}
  </div>
)

const Confirmed = ({
  registration,
  past,
}: {
  registration: RegistrationView
  past: boolean
}) => (
  <div className='ev_done' role='status'>
    <LuCheckCircle aria-hidden='true' />
    <p className='ev_done_title'>
      {past ? 'Vous étiez inscrit(e)' : 'Inscription confirmée'}
    </p>
    <p className='ev_note'>
      Votre code : <strong>{registration.trackingCode}</strong>
      {registration.paymentState === 'paid' && registration.amount
        ? ` · payé ${registration.amount.toLocaleString('fr-FR')} ${
            registration.currency === 'EUR' ? '€' : registration.currency
          }`
        : ''}
    </p>
    {!past && <MeetBlock registration={registration} />}
  </div>
)

const EventPage = ({ item }: { item: LibraryItem }) => {
  const router = useRouter()
  const { session, loading } = useSession()
  const [form, setForm] = useState<RegistrationForm | null>(null)
  const [currency, setCurrency] = useState<PaymentCurrency | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [problem, setProblem] = useState('')
  // A free registration is confirmed at once, on this page: its answer is kept here.
  const [confirmed, setConfirmed] = useState<RegistrationView | null>(null)

  const paid = isPaid(item)
  const here = `/evenements/${item.id}`
  const time = timeRangeLabel(item.startsAt, item.endsAt)

  // What registering is like for this person: asked of the server each time.
  useEffect(() => {
    if (loading || !session || item.past) return undefined
    let cancelled = false
    EventRegistrationAPI.form(item.id)
      .then((next) => {
        if (cancelled) return
        setForm(next)
        setCurrency(
          startingCurrency(
            next.options,
            next.suggested,
            next.registration?.status === 'pending'
              ? next.registration.currency
              : null,
          ),
        )
      })
      .catch((error) => {
        if (cancelled) return
        if (error instanceof BookingError && error.status === 401) return
        setProblem(
          error instanceof Error
            ? error.message
            : 'Impossible de charger l’inscription.',
        )
      })
    return () => {
      cancelled = true
    }
  }, [item.id, item.past, loading, session])

  const state = useMemo(
    () =>
      asideState({
        item,
        sessionLoading: loading,
        signedIn: Boolean(session),
        form,
        confirmed,
      }),
    [item, loading, session, form, confirmed],
  )

  const chosen = form?.options.find((option) => option.currency === currency)

  const submit = async () => {
    if (submitting) return
    if (paid && !chosen) {
      setProblem('Choisissez un moyen de paiement.')
      return
    }
    setSubmitting(true)
    setProblem('')
    try {
      const { registration, redirectUrl } = await EventRegistrationAPI.register(
        item.id,
        paid && currency ? currency : undefined,
      )
      // A paid event: on to the payment page of the gateway chosen (on staging, to
      // the page the payment simulator returns to). That page says where the
      // registration stands: the payment confirms it, not this one.
      if (redirectUrl) {
        window.location.assign(redirectUrl)
        return
      }
      if (['confirmed', 'attended'].includes(registration.status)) {
        setConfirmed(registration)
      } else {
        router.reload()
      }
    } catch (error) {
      setProblem(
        error instanceof BookingError || error instanceof Error
          ? error.message
          : 'L’inscription n’a pas pu être enregistrée.',
      )
    }
    setSubmitting(false)
  }

  return (
    <div className='ev_page'>
      <section className='la_hero ev_hero'>
        <div className='la_hero_inner'>
          <Link href='/lawasis#evenements'>
            <a className='ev_back'>
              <LuArrowLeft aria-hidden='true' /> Tous les événements
            </a>
          </Link>
          <p className='ev_pill'>{kindOf(item)}</p>
          <h1 className='ev_title'>{item.title}</h1>
          {item.subtitle ? <p className='la_lead'>{item.subtitle}</p> : null}
        </div>
      </section>

      <section className='ev_grid'>
        <div className='ev_main'>
          <div className='ev_card'>
            <h2>Informations pratiques</h2>
            <ul className='ev_facts'>
              <li>
                <LuCalendarCheck aria-hidden='true' /> {dayLabel(item.startsAt)}
              </li>
              {time ? (
                <li>
                  <LuClock aria-hidden='true' /> {time}
                </li>
              ) : null}
              <li>
                <LuTag aria-hidden='true' />{' '}
                {priceLabel(item.price, item.priceDzd)}
              </li>
              <li>
                <LuVideo aria-hidden='true' /> Lien de connexion envoyé par
                e-mail
              </li>
              {item.programme ? (
                <li>{PROGRAMME_LABELS[item.programme] ?? item.programme}</li>
              ) : null}
            </ul>
          </div>

          {item.speakerName ? (
            <div className='ev_card'>
              <h2>Intervenant</h2>
              <div className='ev_speaker'>
                <span className='ev_avatar'>
                  {initialsOf(item.speakerName)}
                </span>
                <div>
                  <p className='ev_speaker_name'>{item.speakerName}</p>
                  {item.speakerRole ? (
                    <p className='ev_speaker_role'>{item.speakerRole}</p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <aside className='ev_aside'>
          <div className='ev_card ev_box'>
            {state.kind === 'confirmed' && (
              <Confirmed registration={state.registration} past={item.past} />
            )}

            {state.kind === 'over' && (
              <>
                <p className='ev_price'>Événement terminé</p>
                {item.videoUrl ? (
                  <a
                    className='ev_btn'
                    href={item.videoUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    Revoir le replay
                  </a>
                ) : (
                  <p className='ev_note'>Replay bientôt disponible.</p>
                )}
              </>
            )}

            {state.kind === 'closed' && (
              <>
                <p className='ev_price'>Inscriptions closes</p>
                <p className='ev_note'>
                  Les inscriptions à cet événement sont fermées.
                </p>
              </>
            )}

            {state.kind === 'full' && (
              <>
                <p className='ev_price'>Complet</p>
                <p className='ev_note'>
                  Toutes les places de cet événement sont prises.
                </p>
              </>
            )}

            {state.kind === 'loading' && <p className='ev_note'>Chargement…</p>}

            {state.kind === 'refused' && (
              <>
                <p className='ev_price'>
                  {priceLabel(item.price, item.priceDzd)}
                </p>
                <p className='ev_error' role='status'>
                  {state.message}
                </p>
              </>
            )}

            {state.kind === 'signin' && (
              <>
                <p className='ev_price'>
                  {priceLabel(item.price, item.priceDzd)}
                </p>
                <p className='ev_note'>
                  Réservez votre place : le lien de connexion vous est envoyé
                  par e-mail. Créez votre compte une seule fois (gratuit) : vos
                  informations sont reprises, vous n’avez rien à ressaisir.
                </p>
                <div className='ev_actions'>
                  <Link href={clientSignupHref(here)}>
                    <a className='ev_btn'>Créer mon compte</a>
                  </Link>
                  <Link href={signInHref(here)}>
                    <a className='ev_btn is_outline'>J’ai déjà un compte</a>
                  </Link>
                </div>
              </>
            )}

            {state.kind === 'form' && form && (
              <>
                <p className='ev_price'>
                  {paid ? priceLabel(item.price, item.priceDzd) : 'Gratuit'}
                </p>
                <p className='ev_note'>
                  Réservez votre place, le lien vous est envoyé par e-mail.
                </p>

                {state.waiting ? (
                  <p className='ev_banner' role='status'>
                    Votre place est réservée pendant quelques minutes :
                    finalisez le paiement pour la confirmer.
                  </p>
                ) : null}

                <dl className='ev_who'>
                  <div>
                    <dt>Nom</dt>
                    <dd>{form.attendee.name}</dd>
                  </div>
                  <div>
                    <dt>E-mail</dt>
                    <dd>{form.attendee.email ?? '—'}</dd>
                  </div>
                </dl>
                <p className='ev_note'>
                  Ces informations viennent de votre compte.
                </p>

                {paid ? (
                  <fieldset className='ev_methods'>
                    <legend>Moyen de paiement</legend>
                    {form.options.map((option) => {
                      const text = METHOD_LABELS[option.currency]
                      return (
                        <label
                          key={option.currency}
                          className={`ev_method${
                            currency === option.currency ? ' is_on' : ''
                          }${option.available ? '' : ' is_off'}`}
                        >
                          <input
                            type='radio'
                            name='moyen'
                            value={option.currency}
                            checked={currency === option.currency}
                            disabled={!option.available}
                            onChange={() => setCurrency(option.currency)}
                          />
                          <span className='ev_method_text'>
                            <strong>
                              <LuCreditCard aria-hidden='true' /> {text.title}
                            </strong>
                            <small>
                              {option.available
                                ? text.note
                                : 'Prix non disponible dans cette devise'}
                            </small>
                          </span>
                          <span className='ev_method_price'>
                            {option.label ?? '—'}
                          </span>
                        </label>
                      )
                    })}
                  </fieldset>
                ) : null}

                {problem ? (
                  <p className='ev_error' role='alert'>
                    {problem}
                  </p>
                ) : null}

                <button
                  type='button'
                  className='ev_btn is_wide'
                  disabled={submitting || (paid && !chosen)}
                  onClick={submit}
                >
                  {submitting ? 'Un instant…' : submitLabel(paid, chosen)}
                </button>
                {paid ? (
                  <p className='ev_note is_center'>
                    Paiement sécurisé : vous serez redirigé vers la page de
                    paiement, puis votre inscription est confirmée.
                  </p>
                ) : null}
              </>
            )}

            {problem && state.kind !== 'form' ? (
              <p className='ev_error' role='alert'>
                {problem}
              </p>
            ) : null}
          </div>

          <p className='ev_help'>
            Besoin d’un conseil personnalisé ?{' '}
            <Link href='/orientation'>
              <a>Lancer l’orientation</a>
            </Link>
          </p>
        </aside>
      </section>
    </div>
  )
}

export default EventPage
