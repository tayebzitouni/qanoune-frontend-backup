import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useRef, useState } from 'react'
import { LuShieldCheck, LuUserPlus } from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import client from '@/axios'
import {
  indicatifDe,
  phoneForServer,
} from '@/components/Adhesion/lv/contactFields'
import EmailCodeForm from '@/components/Registration/EmailCodeForm'
import {
  PaysField,
  TelephoneField,
  VilleField,
} from '@/components/Reservation/ContactFields'
import GoogleSignInButton, {
  googleSignInAvailable,
} from '@/components/session/GoogleSignInButton'
import {
  GOOGLE_SIGNIN_FALLBACK,
  signInHref,
  useReturnTo,
  useSession,
} from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

/*
 * Créer mon compte (client).
 *
 * The one form a client fills in, once. It opens a free account — no plan, no
 * payment — and takes the person straight back to where they came from (`?next=`):
 * a cabinet's message page, for instance, which is then ready to send, with
 * nothing to type again. The six-digit code that confirms the address comes right
 * after, as it does for a cabinet: a reply goes to that address, so it has to be
 * the person's own.
 */

type Props = { countries: FlatCountry[]; cities: FlatCity[] }

const RESEND_SECONDS = 60

const passwordIssue = (password: string): string | null => {
  if (password.length < 8) return 'Au moins 8 caractères'
  if (!/[a-zA-Z]/.test(password)) return 'Au moins une lettre'
  if (!/[0-9]/.test(password)) return 'Au moins un chiffre'
  return null
}

const readable = (error: unknown, fallback: string): string => {
  const response = (
    error as { response?: { data?: { message?: string; fr?: string } } }
  )?.response?.data
  const raw = response?.fr ?? response?.message
  if (!raw) return fallback
  try {
    const parsed = JSON.parse(raw)
    return parsed.fr || parsed.message || fallback
  } catch {
    return raw.length < 240 ? raw : fallback
  }
}

type Step = 'form' | 'code'

const Page = ({ countries, cities }: Props) => {
  const router = useRouter()
  const { session, loading, signIn, signInWithGoogle } = useSession()
  const next = useReturnTo('/mon-espace')
  const countryOptions = countries
    .map((c) => c.displayName)
    .concat('Autre pays')

  const [step, setStep] = useState<Step>('form')
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirm: '',
    country: 'Algérie',
    city: '',
    dialCode: indicatifDe('Algérie'),
    phone: '',
  })
  const [consent, setConsent] = useState(false)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [resendIn, setResendIn] = useState(0)
  const created = useRef(false)

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  // Already signed in (and not in the middle of confirming): nothing to create.
  useEffect(() => {
    if (!loading && session && !created.current) router.replace(next)
  }, [loading, session, next, router])

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  const problem = passwordIssue(form.password)
  const mismatch = form.password !== form.confirm
  const missingIdentity = !form.firstName.trim() || !form.lastName.trim()
  const missingEmail = !form.email.includes('@')
  const missingCity = !form.city.trim()
  const missingConsent = !consent
  const valid =
    !missingIdentity &&
    !missingEmail &&
    !missingCity &&
    !problem &&
    !mismatch &&
    !missingConsent

  // What stops submitting, in the order the form reads top to bottom — so a
  // button that looks dead (nothing to click gives any reason) always has one
  // clear sentence instead. Autofill is the usual cause: it can tick the
  // consent box on screen without telling React, which the person cannot see.
  const blocker = !touched
    ? ''
    : missingIdentity
      ? 'Indiquez votre prénom et votre nom.'
      : missingEmail
        ? 'Indiquez une adresse e-mail valide.'
        : problem
          ? problem
          : mismatch
            ? 'Les mots de passe ne correspondent pas.'
            : missingCity
              ? 'Choisissez votre ville.'
              : missingConsent
                ? 'Cochez la case d’acceptation des conditions pour continuer.'
                : ''

  // Every field still missing, in red once the person tried to go on, so they see
  // all that was forgotten at once and not only the first thing.
  const redIf = (bad: boolean) => (touched && bad ? ' is_invalid' : '')
  const forgotten = !touched
    ? []
    : [
        !form.firstName.trim() && 'prénom',
        !form.lastName.trim() && 'nom',
        missingEmail && 'e-mail',
        problem && 'mot de passe',
        !problem && mismatch && 'confirmation du mot de passe',
        missingCity && 'ville',
        missingConsent && 'case d’acceptation',
      ].filter(Boolean)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!valid || saving) return
    setSaving(true)
    setError('')
    try {
      await client.post('/registrations/client', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        country: form.country,
        city: form.city.trim(),
        ...(form.phone.trim()
          ? { phoneNumber: phoneForServer(form.dialCode, form.phone) }
          : {}),
        consent,
      })
    } catch (caught) {
      setError(
        readable(caught, 'Votre compte n’a pas pu être créé. Réessayez.'),
      )
      setSaving(false)
      return
    }

    created.current = true
    try {
      await signIn(form.email.trim(), form.password)
    } catch {
      setError(
        'Votre compte est créé, mais la connexion automatique a échoué. Connectez-vous avec votre e-mail et votre mot de passe.',
      )
      setSaving(false)
      return
    }
    setSaving(false)
    setResendIn(RESEND_SECONDS)
    setStep('code')
  }

  const resend = async () => {
    if (resendIn > 0) return
    setNote('')
    try {
      await AccountAPI.sendEmailConfirmation()
      setNote('Un nouveau code vient d’être envoyé.')
      setResendIn(RESEND_SECONDS)
    } catch (caught) {
      setNote(
        caught instanceof AccountError
          ? caught.message
          : 'Le message n’a pas pu être renvoyé.',
      )
    }
  }

  return (
    <>
      <Head>
        <title>Créer mon compte | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='msg_page'>
        <section className='msg_hero'>
          <div className='msg_hero_inner'>
            <h1>
              <LuUserPlus />{' '}
              {step === 'form' ? 'Créer mon compte' : 'Confirmez votre e-mail'}
            </h1>
            <p className='msg_hero_lead'>
              {step === 'form'
                ? 'Un compte gratuit, une seule fois : vos informations sont reprises pour chaque message et chaque réservation.'
                : `Un code à 6 chiffres vient d’être envoyé à ${form.email.trim()}.`}
            </p>
          </div>
        </section>

        <div className='msg_body'>
          {step === 'form' ? (
            <form className='msg_card' onSubmit={submit} noValidate>
              <div className='msg_grid'>
                <div className='resa_field'>
                  <label className='resa_label' htmlFor='prenom'>
                    Prénom
                  </label>
                  <input
                    id='prenom'
                    className={`resa_input${redIf(!form.firstName.trim())}`}
                    autoComplete='given-name'
                    value={form.firstName}
                    onChange={(e) => set('firstName', e.target.value)}
                  />
                </div>
                <div className='resa_field'>
                  <label className='resa_label' htmlFor='nom'>
                    Nom de famille
                  </label>
                  <input
                    id='nom'
                    className={`resa_input${redIf(!form.lastName.trim())}`}
                    autoComplete='family-name'
                    value={form.lastName}
                    onChange={(e) => set('lastName', e.target.value)}
                  />
                </div>
                <div className='msg_grid_wide'>
                  <div className='resa_field'>
                    <label className='resa_label' htmlFor='email'>
                      E-mail
                    </label>
                    <input
                      id='email'
                      type='email'
                      className={`resa_input${redIf(missingEmail)}`}
                      autoComplete='email'
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      placeholder='vous@exemple.com'
                    />
                  </div>
                </div>
                <div className='resa_field'>
                  <label className='resa_label' htmlFor='password'>
                    Mot de passe
                  </label>
                  <input
                    id='password'
                    type='password'
                    className={`resa_input${redIf(Boolean(problem))}`}
                    autoComplete='new-password'
                    value={form.password}
                    onChange={(e) => set('password', e.target.value)}
                  />
                </div>
                <div className='resa_field'>
                  <label className='resa_label' htmlFor='confirm'>
                    Confirmer le mot de passe
                  </label>
                  <input
                    id='confirm'
                    type='password'
                    className={`resa_input${redIf(mismatch)}`}
                    autoComplete='new-password'
                    value={form.confirm}
                    onChange={(e) => set('confirm', e.target.value)}
                  />
                </div>
                <PaysField
                  value={form.country}
                  options={countryOptions}
                  onChange={(v) => {
                    set('country', v)
                    set('dialCode', indicatifDe(v))
                    set('city', '')
                  }}
                />
                <VilleField
                  value={form.city}
                  onChange={(v) => set('city', v)}
                  country={form.country}
                  cities={cities}
                />
                <div className='msg_grid_wide'>
                  <TelephoneField
                    indicatif={form.dialCode}
                    onIndicatifChange={(v) => set('dialCode', v)}
                    value={form.phone}
                    onChange={(v) => set('phone', v)}
                  />
                </div>
              </div>

              <label
                className='msg_consent'
                style={
                  touched && missingConsent
                    ? { color: '#b42318', outline: '1px solid #dc2626' }
                    : undefined
                }
              >
                <input
                  type='checkbox'
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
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

              {blocker && <p className='msg_error'>{blocker}</p>}
              {forgotten.length > 1 && (
                <p className='msg_error'>
                  Champs à compléter : {forgotten.join(', ')}.
                </p>
              )}
              {error && <p className='msg_error'>{error}</p>}

              <div className='msg_actions'>
                <button
                  type='submit'
                  className='qa_btn is_primary is_lg'
                  disabled={saving || (touched && !valid)}
                >
                  {saving ? 'Création…' : 'Créer mon compte'}
                </button>
                <span className='msg_secure'>
                  <LuShieldCheck /> Gratuit, sans engagement
                </span>
              </div>

              {googleSignInAvailable && (
                <div className='gs_or'>
                  <span>ou</span>
                  <GoogleSignInButton
                    text='signup_with'
                    onCredential={async (credential) => {
                      setError('')
                      try {
                        await signInWithGoogle(credential, undefined, {
                          rejectExisting: true,
                        })
                        router.replace(next)
                      } catch (caught) {
                        setError(
                          caught instanceof Error && caught.message
                            ? caught.message
                            : GOOGLE_SIGNIN_FALLBACK,
                        )
                      }
                    }}
                  />
                </div>
              )}

              <p className='msg_count'>
                Vous avez déjà un compte ?{' '}
                <Link href={signInHref(next)}>
                  <a>Connectez-vous</a>
                </Link>
              </p>
            </form>
          ) : (
            <div className='msg_card'>
              <EmailCodeForm onConfirmed={() => router.replace(next)} />
              <p className='msg_count'>
                {note ||
                  'Vous ne le voyez pas ? Regardez dans vos courriers indésirables.'}{' '}
                <button
                  type='button'
                  className='msg_link'
                  onClick={resend}
                  disabled={resendIn > 0}
                >
                  {resendIn > 0
                    ? `Renvoyer le code (${resendIn} s)`
                    : 'Renvoyer le code'}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async () => {
  const { countries, cities } = await api.getCountries()
  return { props: { countries, cities } }
}

Page.getLayout = (page) => <Layout>{page}</Layout>

export default Page
