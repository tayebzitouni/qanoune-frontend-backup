import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'

import BookingAPI from '@/api/booking.api'
import EventRegistrationAPI, {
  GuestRegistrationForm,
  PaymentCurrency,
  RegistrationView,
} from '@/api/eventRegistration.api'
import { FlatCity } from '@/api/models/common'
import { indicatifDe } from '@/components/Adhesion/lv/contactFields'
import {
  PaysField,
  TelephoneField,
  VilleField,
} from '@/components/Reservation/ContactFields'
import { signInHref } from '@/components/session/SessionProvider'

import { startingCurrency, submitLabel } from './eventPageRules'
import {
  currencyForCountry,
  GuestFields,
  GuestProblems,
  GuestRefusal,
  guestPayload,
  guestProblems,
  hasProblems,
  refusalOf,
} from './guestForm'
import { isPaid, LibraryItem, priceLabel } from './library'
import PaymentMethods from './PaymentMethods'

/*
 * The small form of a visitor with no account, in the box of an event.
 *
 * Like the events of JuridiLab: who the visitor is (name, e-mail, phone, country,
 * city) and nothing more — no password, no account to open first. A paid event then
 * takes them to the payment page of the way to pay they chose (dinars by SATIM,
 * euros by Mollie); a free one registers them at once and mails the link.
 *
 * An address that already has a space is asked to sign in instead (an address typed
 * by a stranger must not open someone's space); the server says so too.
 */

const EMPTY: GuestFields = {
  firstName: '',
  lastName: '',
  email: '',
  dialCode: indicatifDe('Algérie'),
  phone: '',
  country: 'Algérie',
  city: '',
}

const GuestForm = ({
  item,
  countries,
  cities,
  here,
  onRegistered,
}: {
  item: LibraryItem
  countries: string[]
  cities?: FlatCity[]
  /** Where to come back to after signing in. */
  here: string
  onRegistered: (
    registration: RegistrationView,
    email: string,
    existingAccount: boolean,
  ) => void
}) => {
  const paid = isPaid(item)
  const [fields, setFields] = useState<GuestFields>(EMPTY)
  const [consent, setConsent] = useState(false)
  const [problems, setProblems] = useState<GuestProblems>({})
  const [server, setServer] = useState<GuestRegistrationForm | null>(null)
  const [loadError, setLoadError] = useState('')
  const [currency, setCurrency] = useState<PaymentCurrency | null>(null)
  const [chose, setChose] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [refusal, setRefusal] = useState<GuestRefusal | null>(null)
  const [emailTaken, setEmailTaken] = useState(false)

  const set = <K extends keyof GuestFields>(key: K, value: GuestFields[K]) => {
    setFields((current) => ({ ...current, [key]: value }))
    setProblems((current) => ({ ...current, [key]: undefined }))
  }

  // What the event offers a visitor, asked of the server: whether it still takes
  // registrations and the ways to pay.
  useEffect(() => {
    let cancelled = false
    EventRegistrationAPI.guestForm(item.id)
      .then((next) => {
        if (!cancelled) setServer(next)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Impossible de charger l’inscription.',
          )
        }
      })
    return () => {
      cancelled = true
    }
  }, [item.id])

  // The way to pay starts where the visitor's country points, until they choose.
  useEffect(() => {
    if (!server || chose) return
    setCurrency(
      startingCurrency(server.options, currencyForCountry(fields.country)),
    )
  }, [server, fields.country, chose])

  const options = server?.options ?? []
  const chosen = options.find((option) => option.currency === currency)

  const checkEmail = async () => {
    const email = fields.email.trim()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setEmailTaken(false)
      return
    }
    setEmailTaken(await BookingAPI.emailHasAccount(email))
  }

  const countryOptions = useMemo(() => countries, [countries])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return
    const found = guestProblems(fields, consent)
    setProblems(found)
    setRefusal(null)
    if (hasProblems(found)) return
    if (paid && !chosen) {
      setRefusal({ message: 'Choisissez un moyen de paiement.', signIn: false })
      return
    }
    setSubmitting(true)
    try {
      const { registration, redirectUrl, existingAccount } =
        await EventRegistrationAPI.registerAsGuest(
          item.id,
          guestPayload(fields),
          paid && currency ? currency : undefined,
        )
      // A paid event: on to the payment page of the way to pay chosen. The payment
      // confirms the registration, not this page.
      if (redirectUrl) {
        window.location.assign(redirectUrl)
        return
      }
      onRegistered(
        registration,
        fields.email.trim().toLowerCase(),
        existingAccount === true,
      )
    } catch (error) {
      setRefusal(refusalOf(error))
    }
    setSubmitting(false)
  }

  if (loadError) {
    return (
      <p className='ev_error' role='alert'>
        {loadError}
      </p>
    )
  }
  if (!server) return <p className='ev_note'>Chargement…</p>
  if (!server.decision.ok) {
    return (
      <p className='ev_error' role='status'>
        {server.decision.message ?? 'Inscription impossible.'}
      </p>
    )
  }

  return (
    <form className='ev_form' onSubmit={submit} noValidate>
      <p className='ev_price'>
        {paid ? priceLabel(item.price, item.priceDzd) : 'Gratuit'}
      </p>
      <p className='ev_note'>
        Aucun compte à créer : remplissez ce petit formulaire
        {paid
          ? ', puis choisissez votre moyen de paiement.'
          : ' et le lien de connexion vous est envoyé par e-mail.'}
      </p>

      <div className='ev_form_row'>
        <div className='resa_field'>
          <label className='resa_label' htmlFor='ev-prenom'>
            Prénom
          </label>
          <input
            id='ev-prenom'
            className='resa_input'
            autoComplete='given-name'
            value={fields.firstName}
            onChange={(e) => set('firstName', e.target.value)}
            aria-invalid={Boolean(problems.firstName)}
          />
          {problems.firstName ? (
            <p className='ev_field_error'>{problems.firstName}</p>
          ) : null}
        </div>
        <div className='resa_field'>
          <label className='resa_label' htmlFor='ev-nom'>
            Nom de famille
          </label>
          <input
            id='ev-nom'
            className='resa_input'
            autoComplete='family-name'
            value={fields.lastName}
            onChange={(e) => set('lastName', e.target.value)}
            aria-invalid={Boolean(problems.lastName)}
          />
          {problems.lastName ? (
            <p className='ev_field_error'>{problems.lastName}</p>
          ) : null}
        </div>
      </div>

      <div className='resa_field'>
        <label className='resa_label' htmlFor='ev-email'>
          E-mail
        </label>
        <input
          id='ev-email'
          type='email'
          className='resa_input'
          autoComplete='email'
          placeholder='vous@exemple.com'
          value={fields.email}
          onChange={(e) => {
            set('email', e.target.value)
            setEmailTaken(false)
          }}
          onBlur={checkEmail}
          aria-invalid={Boolean(problems.email)}
        />
        {problems.email ? (
          <p className='ev_field_error'>{problems.email}</p>
        ) : null}
      </div>

      {emailTaken ? (
        <p className='ev_info' role='status'>
          Cette adresse e-mail a déjà un espace Qanoune : votre inscription y
          sera ajoutée automatiquement, sans rien de plus à faire.
        </p>
      ) : null}

      <div>
        <TelephoneField
          id='ev-tel'
          indicatif={fields.dialCode}
          onIndicatifChange={(value) => set('dialCode', value)}
          value={fields.phone}
          onChange={(value) => set('phone', value)}
        />
        {problems.phone ? (
          <p className='ev_field_error'>{problems.phone}</p>
        ) : null}
      </div>

      <div className='ev_form'>
        <div>
          <PaysField
            id='ev-pays'
            value={fields.country}
            options={countryOptions}
            onChange={(value) => {
              setFields((current) => ({
                ...current,
                country: value,
                dialCode: indicatifDe(value),
                city: '',
              }))
              setProblems((current) => ({
                ...current,
                country: undefined,
                city: undefined,
              }))
            }}
          />
          {problems.country ? (
            <p className='ev_field_error'>{problems.country}</p>
          ) : null}
        </div>
        <div>
          <VilleField
            id='ev-ville'
            value={fields.city}
            onChange={(value) => set('city', value)}
            country={fields.country}
            cities={cities}
          />
          {problems.city ? (
            <p className='ev_field_error'>{problems.city}</p>
          ) : null}
        </div>
      </div>

      {paid ? (
        <PaymentMethods
          options={options}
          currency={currency}
          onChange={(next) => {
            setChose(true)
            setCurrency(next)
          }}
        />
      ) : null}

      <label className='ev_consent'>
        <input
          type='checkbox'
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked)
            setProblems((current) => ({ ...current, consent: undefined }))
          }}
        />
        <span>
          J’accepte les{' '}
          <Link href='/cgu'>
            <a target='_blank' rel='noopener noreferrer'>
              conditions d’utilisation
            </a>
          </Link>{' '}
          et la{' '}
          <Link href='/confidentialite'>
            <a target='_blank' rel='noopener noreferrer'>
              politique de confidentialité
            </a>
          </Link>
          .
        </span>
      </label>
      {problems.consent ? (
        <p className='ev_field_error'>{problems.consent}</p>
      ) : null}

      {refusal ? (
        <p className='ev_error' role='alert'>
          {refusal.message}
          {refusal.signIn ? (
            <>
              {' '}
              <Link href={signInHref(here)}>
                <a>Me connecter</a>
              </Link>
            </>
          ) : null}
        </p>
      ) : null}

      <button
        type='submit'
        className='ev_btn is_wide'
        disabled={submitting || (paid && !chosen)}
      >
        {submitting ? 'Un instant…' : submitLabel(paid, chosen)}
      </button>
      {paid ? (
        <p className='ev_note is_center'>
          Paiement sécurisé : vous serez redirigé vers la page de paiement, puis
          votre inscription est confirmée et le lien vous est envoyé.
        </p>
      ) : null}

      <p className='ev_note is_center'>
        Vous avez déjà un compte ?{' '}
        <Link href={signInHref(here)}>
          <a>Connectez-vous</a>
        </Link>
      </p>
    </form>
  )
}

export default GuestForm
