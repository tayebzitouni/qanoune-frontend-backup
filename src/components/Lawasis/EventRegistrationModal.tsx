import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { LuCalendarCheck, LuCheckCircle, LuClock, LuTag } from 'react-icons/lu'
import Modal from 'react-responsive-modal'
import 'react-responsive-modal/styles.css'

import { BookingError } from '@/api/booking.api'
import EventRegistrationAPI, {
  RegistrationForm,
  RegistrationView,
} from '@/api/eventRegistration.api'
import { signInHref, useSession } from '@/components/session/SessionProvider'

import { LibraryItem, dayLabel, priceLabel, timeRangeLabel } from './library'

type Props = {
  /** The event being registered for; closed when null. */
  item: LibraryItem | null
  onClose: () => void
  /** Told whenever the person's registration for an event changes. */
  onChanged: (registration: RegistrationView) => void
}

type Step =
  | { kind: 'loading' }
  | { kind: 'signin' }
  | { kind: 'error'; message: string }
  | { kind: 'form'; form: RegistrationForm }
  | { kind: 'done'; registration: RegistrationView }

const messageOf = (error: unknown, fallback: string): string =>
  error instanceof BookingError || error instanceof Error
    ? error.message
    : fallback

/**
 * Registering for an event, inside Qanoune.
 *
 * It asks the server first — may this person register, what would it cost them in
 * the currency of their country, are they already registered — and shows exactly
 * that: the price on this screen is the server's, and nothing the screen holds is
 * sent back as an amount. Their name, e-mail and phone come from their account;
 * they are not asked again.
 *
 *  - free: one confirmation, and they are registered;
 *  - paid: the button sends them to pay, and the registration is confirmed only
 *    when the payment is (the page they return to says where it stands).
 */
const EventRegistrationModal = ({ item, onClose, onChanged }: Props) => {
  const router = useRouter()
  const { session, loading: sessionLoading } = useSession()
  const [step, setStep] = useState<Step>({ kind: 'loading' })
  const [working, setWorking] = useState(false)
  const [problem, setProblem] = useState('')

  // Ask the server what registering is like for this person, each time the
  // dialog is opened on an event.
  useEffect(() => {
    if (!item) return
    setProblem('')
    setWorking(false)
    if (sessionLoading) {
      setStep({ kind: 'loading' })
      return
    }
    if (!session) {
      setStep({ kind: 'signin' })
      return
    }
    let cancelled = false
    setStep({ kind: 'loading' })
    EventRegistrationAPI.form(item.id)
      .then((form) => {
        if (!cancelled) setStep({ kind: 'form', form })
      })
      .catch((error) => {
        if (cancelled) return
        if (error instanceof BookingError && error.status === 401) {
          setStep({ kind: 'signin' })
          return
        }
        setStep({
          kind: 'error',
          message: messageOf(error, 'Impossible de charger l’inscription.'),
        })
      })
    return () => {
      cancelled = true
    }
  }, [item, session, sessionLoading])

  const register = async () => {
    if (!item || working) return
    setWorking(true)
    setProblem('')
    try {
      const { registration, redirectUrl } = await EventRegistrationAPI.register(
        item.id,
      )
      onChanged(registration)
      // A paid event: on to the payment, or, on staging, to the page the payment
      // simulator returns to. That page says where the registration stands: the
      // payment confirms it, not this screen.
      if (redirectUrl) {
        window.location.assign(redirectUrl)
        return
      }
      // A free event: registered.
      setStep({ kind: 'done', registration })
    } catch (error) {
      setProblem(messageOf(error, 'L’inscription n’a pas pu être enregistrée.'))
    } finally {
      setWorking(false)
    }
  }

  const when = item
    ? [dayLabel(item.startsAt), timeRangeLabel(item.startsAt, item.endsAt)]
        .filter(Boolean)
        .join(' · ')
    : ''

  return (
    <Modal
      open={!!item}
      onClose={onClose}
      center
      classNames={{ modal: 'la_reg_modal' }}
      styles={{
        modal: {
          maxWidth: 520,
          width: 'calc(100% - 24px)',
          padding: 0,
          borderRadius: 16,
          margin: 12,
        },
        overlay: { background: 'rgba(23, 20, 61, 0.55)' },
      }}
    >
      {item && (
        <div className='la_reg'>
          <header className='la_reg_head'>
            <p>S’inscrire à l’événement</p>
            <h2>{item.title}</h2>
            <ul>
              <li>
                <LuCalendarCheck aria-hidden='true' /> {dayLabel(item.startsAt)}
              </li>
              {timeRangeLabel(item.startsAt, item.endsAt) && (
                <li>
                  <LuClock aria-hidden='true' />{' '}
                  {timeRangeLabel(item.startsAt, item.endsAt)}
                </li>
              )}
              <li>
                <LuTag aria-hidden='true' />{' '}
                {priceLabel(item.price, item.priceDzd)}
              </li>
            </ul>
          </header>

          <div className='la_reg_body'>
            {step.kind === 'loading' && (
              <p className='la_reg_note'>Chargement…</p>
            )}

            {step.kind === 'signin' && (
              <>
                <p>
                  Connectez-vous à votre compte Qanoune pour vous inscrire : vos
                  informations sont reprises de votre compte, vous n’avez rien à
                  ressaisir.
                </p>
                <div className='la_reg_actions'>
                  <Link
                    href={signInHref(
                      `${router.asPath.split('#')[0]}#evenements`,
                    )}
                  >
                    <a className='la_card_cta'>
                      Se connecter ou créer un compte
                    </a>
                  </Link>
                </div>
              </>
            )}

            {step.kind === 'error' && (
              <p className='la_reg_error' role='alert'>
                {step.message}
              </p>
            )}

            {step.kind === 'done' && (
              <div className='la_reg_done' role='status'>
                <LuCheckCircle aria-hidden='true' />
                <h3>Vous êtes inscrit(e)</h3>
                <p>
                  Un e-mail de confirmation vous a été envoyé. Votre code :{' '}
                  <strong>{step.registration.trackingCode}</strong>
                </p>
                <div className='la_reg_actions'>
                  <button
                    type='button'
                    className='la_card_cta'
                    onClick={onClose}
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {step.kind === 'form' && (
              <FormStep
                form={step.form}
                working={working}
                problem={problem}
                when={when}
                onRegister={register}
                onClose={onClose}
              />
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}

const FormStep = ({
  form,
  working,
  problem,
  when,
  onRegister,
  onClose,
}: {
  form: RegistrationForm
  working: boolean
  problem: string
  when: string
  onRegister: () => void
  onClose: () => void
}) => {
  const { registration, decision, quote, attendee } = form

  // Already registered (and paid, if it had to be).
  if (registration && ['confirmed', 'attended'].includes(registration.status)) {
    return (
      <div className='la_reg_done' role='status'>
        <LuCheckCircle aria-hidden='true' />
        <h3>Vous êtes déjà inscrit(e)</h3>
        <p>
          {when ? `${when}. ` : ''}Votre code :{' '}
          <strong>{registration.trackingCode}</strong>
        </p>
        <div className='la_reg_actions'>
          <button type='button' className='la_card_cta' onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    )
  }

  // A refusal that is not "waiting for payment" ends the form with its reason.
  const refused = decision.ok ? null : decision
  if (refused && refused.code !== 'payment_pending') {
    return (
      <>
        <p className='la_reg_error' role='status'>
          {refused.message}
        </p>
        <div className='la_reg_actions'>
          <button type='button' className='la_card_cta' onClick={onClose}>
            Fermer
          </button>
        </div>
      </>
    )
  }
  const waitingForPayment = refused?.code === 'payment_pending'

  const paid = quote.kind === 'paid'
  return (
    <>
      <dl className='la_reg_who'>
        <div>
          <dt>Nom</dt>
          <dd>{attendee.name}</dd>
        </div>
        {attendee.email && (
          <div>
            <dt>E-mail</dt>
            <dd>{attendee.email}</dd>
          </div>
        )}
        {attendee.phone && (
          <div>
            <dt>Téléphone</dt>
            <dd>{attendee.phone}</dd>
          </div>
        )}
      </dl>
      <p className='la_reg_note'>Ces informations viennent de votre compte.</p>

      {quote.kind === 'unavailable' ? (
        <p className='la_reg_error' role='status'>
          {quote.reason}
        </p>
      ) : (
        <p className='la_reg_price'>
          {paid ? (
            <>
              À payer : <strong>{quote.label}</strong>
            </>
          ) : (
            <strong>Gratuit</strong>
          )}
        </p>
      )}

      {waitingForPayment && (
        <p className='la_reg_note'>
          Votre inscription attend son paiement : reprenez-le pour confirmer
          votre place.
        </p>
      )}

      {problem && (
        <p className='la_reg_error' role='alert'>
          {problem}
        </p>
      )}

      <div className='la_reg_actions'>
        <button
          type='button'
          className='la_card_cta'
          disabled={working || quote.kind === 'unavailable'}
          onClick={onRegister}
        >
          {working
            ? 'Un instant…'
            : paid
              ? waitingForPayment
                ? `Reprendre le paiement · ${quote.label}`
                : `Payer ${quote.label} et m’inscrire`
              : 'Confirmer mon inscription'}
        </button>
        <button type='button' className='la_reg_cancel' onClick={onClose}>
          Annuler
        </button>
      </div>
    </>
  )
}

export default EventRegistrationModal
