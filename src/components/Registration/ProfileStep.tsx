import { Formik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuCheck, LuMail, LuRocket } from 'react-icons/lu'
import PhoneInput from 'react-phone-input-2'
import * as Yup from 'yup'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import Specialities from '@/api/enums/specialities.enum'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import SpaceAPI from '@/api/space.api'
import RegistrationSteps from '@/components/Checkout/RegistrationSteps'
import { toProfileForm } from '@/components/EspacePro/profileMapping'
import SelectField from '@/components/SelectField'
import { signInHref, useSession } from '@/components/session/SessionProvider'

import EmailCodeForm from './EmailCodeForm'
import {
  forgetRegistration,
  PendingRegistration,
  recallCheckoutCountry,
  recallRegistration,
  rememberRegistration,
} from './registrationStore'

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  /** The page was opened on the e-mail step (the address survives a reload). */
  emailStep: boolean
}

type Values = {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  gender: 'homme' | 'femme'
  speciality: string
  phoneNumber: string
  country: string
  city: string
  street: string
  acceptsLegalAid: boolean
  cardId: File | null
  cardPro: File | null
}

const schema = Yup.object().shape({
  firstName: Yup.string().trim().required('Ce champ est requis'),
  lastName: Yup.string().trim().required('Ce champ est requis'),
  email: Yup.string().email('E-mail invalide').required('Ce champ est requis'),
  password: Yup.string()
    .required('Ce champ est requis')
    .min(8, 'Au moins 8 caractères')
    .matches(/[a-zA-Z]/, 'Au moins une lettre')
    .matches(/[0-9]/, 'Au moins un chiffre'),
  confirmPassword: Yup.string()
    .required('Ce champ est requis')
    .oneOf([Yup.ref('password')], 'Les mots de passe ne correspondent pas'),
  speciality: Yup.string().required('Ce champ est requis'),
  phoneNumber: Yup.string().required('Ce champ est requis').min(3),
  country: Yup.string().required('Ce champ est requis'),
  city: Yup.string().required('Ce champ est requis'),
  street: Yup.string(),
})

const isFranceCountry = (value: string): boolean =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase() ===
    'france' || value.toLowerCase() === 'fra'

const POLL_MS = 4000
// The server allows one resend a minute per address; waiting less only earns a 429.
const RESEND_SECONDS = 60

type Stage = 'loading' | 'form' | 'email'

/**
 * The one form after the payment, then the e-mail confirmation that opens the
 * space.
 *
 * Paying came first, so the person has no account until this form is sent: it
 * names who the cabinet is and how it signs in, and the back end turns the paid
 * registration — found through the key in the address, or the one kept in the
 * browser — into the account. The person is then signed in, their documents sent
 * (Suits asks for both), and a message sent to confirm the address. The last
 * screen waits for the click and moves on by itself, from whichever device the
 * message is opened on.
 */
const ProfileStep = ({ countries, cities, professions, emailStep }: Props) => {
  const router = useRouter()
  const { session, loading: sessionLoading, signIn } = useSession()

  const [stage, setStage] = useState<Stage>('loading')
  const [entry, setEntry] = useState<PendingRegistration | null>(null)
  const [email, setEmail] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [docsNote, setDocsNote] = useState('')
  const [saving, setSaving] = useState(false)

  const [confirmed, setConfirmed] = useState(false)
  const [resendIn, setResendIn] = useState(0)
  const [resendNote, setResendNote] = useState('')

  const accountType = session?.accountType?.toUpperCase() ?? ''

  // Which step this is, read once on arrival: the key to a paid registration
  // opens the form; the e-mail step needs the person signed in; anything else
  // has no business here.
  useEffect(() => {
    if (!router.isReady || sessionLoading) return

    const queryToken =
      typeof router.query.token === 'string' ? router.query.token : null
    const queryPlan =
      typeof router.query.plan === 'string' ? router.query.plan : null
    const stored = recallRegistration()
    const found: PendingRegistration | null = queryToken
      ? { token: queryToken, plan: queryPlan ?? stored?.plan ?? null }
      : stored

    if (emailStep) {
      if (!session) {
        router.replace(signInHref('/inscription/profil?etape=email'))
        return
      }
      AccountAPI.getMine()
        .then((mine) => setEmail(toProfileForm(mine).email))
        .catch(() => undefined)
      setStage('email')
      return
    }

    if (found) {
      rememberRegistration(found)
      setEntry(found)
      setStage('form')
      // Keep the key out of the address bar, history and referrers.
      if (queryToken) {
        router.replace('/inscription/profil', undefined, { shallow: true })
      }
      return
    }

    // A cabinet already signed in has its space; nobody else has a form to fill.
    router.replace(accountType === 'PRO' ? '/espace-pro' : '/signup')
    // Read once on arrival: moving to the e-mail step later changes the router,
    // and must not read it all over again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, sessionLoading])

  // Waiting for the click: ask whether the address is confirmed, and go to the
  // space as soon as it is.
  useEffect(() => {
    if (stage !== 'email') return undefined
    let cancelled = false
    const check = () =>
      AccountAPI.isEmailConfirmed()
        .then((ok) => {
          if (!cancelled && ok) setConfirmed(true)
        })
        .catch(() => undefined)
    check()
    const timer = window.setInterval(check, POLL_MS)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [stage])

  useEffect(() => {
    if (!confirmed) return undefined
    const timer = window.setTimeout(() => router.push('/espace-pro'), 1400)
    return () => window.clearTimeout(timer)
  }, [confirmed, router])

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const timer = window.setTimeout(() => setResendIn(resendIn - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  const resend = useCallback(async () => {
    setResendNote('')
    try {
      await AccountAPI.sendEmailConfirmation()
      setResendNote('Un nouveau code vient d’être envoyé.')
      setResendIn(RESEND_SECONDS)
    } catch (error) {
      setResendNote(
        error instanceof AccountError
          ? error.message
          : 'Le message n’a pas pu être renvoyé.',
      )
    }
  }, [])

  const isSuits = entry?.plan === 'plan-suits'
  const wantsCard = isSuits || entry?.plan === 'plan-oustad'

  const submit = async (values: Values) => {
    if (!entry) return
    setSubmitError('')

    if (isSuits && (!values.cardId || !values.cardPro)) {
      setSubmitError(
        'Pour le plan Suits, la carte d’identité et la carte professionnelle sont requises.',
      )
      return
    }

    setSaving(true)
    try {
      await api.completeRegistration({
        token: entry.token,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        password: values.password,
        speciality: values.speciality as Specialities,
        gender: values.gender,
        phoneNumber: values.phoneNumber,
        country: values.country,
        city: values.city,
        street: values.street,
        // Only a lawyer practising in France can take legal-aid cases.
        acceptsLegalAid:
          values.speciality === Specialities.AVOCAT &&
          isFranceCountry(values.country) &&
          values.acceptsLegalAid,
      })
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Votre inscription n’a pas pu être enregistrée',
      )
      setSaving(false)
      return
    }

    // The registration is an account now: the key has done its job.
    forgetRegistration()
    setEmail(values.email.trim())

    try {
      await signIn(values.email.trim(), values.password)
    } catch {
      setSubmitError(
        'Votre inscription est enregistrée, mais la connexion automatique a échoué. Connectez-vous avec votre e-mail et votre mot de passe.',
      )
      setSaving(false)
      return
    }

    try {
      if (values.cardId)
        await SpaceAPI.uploadDocument('identity', values.cardId)
      if (values.cardPro) {
        await SpaceAPI.uploadDocument('professional', values.cardPro)
      }
    } catch {
      // The account stands; the documents can be sent again from the space.
      setDocsNote(
        'Vos pièces n’ont pas pu être envoyées : vous pourrez les ajouter depuis votre espace.',
      )
    }

    try {
      await AccountAPI.sendEmailConfirmation()
      setResendIn(RESEND_SECONDS)
    } catch {
      setResendNote(
        'Le message de confirmation n’a pas pu être envoyé : renvoyez-le ci-dessous.',
      )
    }

    setStage('email')
    router.replace('/inscription/profil?etape=email', undefined, {
      shallow: true,
    })
    setSaving(false)
  }

  if (stage === 'loading') {
    return (
      <div className='co_wrap'>
        <div className='ob_card co_panel co_wait' aria-busy='true'>
          <div className='co_wait_icon'>
            <FaSpinner className='fa-spin' />
          </div>
          <p>Un instant…</p>
        </div>
      </div>
    )
  }

  if (stage === 'email') {
    return (
      <div className='co_wrap'>
        <div className='co_steps_card ob_card'>
          <RegistrationSteps current={3} />
        </div>
        <div className='ob_card co_panel co_wait'>
          <div className={`co_wait_icon${confirmed ? ' is_ok' : ''}`}>
            {confirmed ? <LuCheck /> : <LuMail />}
          </div>
          {confirmed ? (
            <>
              <h2 className='co_h'>Adresse confirmée</h2>
              <p>Merci ! Nous vous conduisons à votre espace…</p>
            </>
          ) : (
            <>
              <h2 className='co_h'>Confirmez votre adresse e-mail</h2>
              <p>
                Nous avons envoyé un code à 6 chiffres à{' '}
                <strong>{email || session?.email}</strong>. Saisissez-le
                ci-dessous, ou cliquez sur le bouton du message : vous serez
                ensuite conduit(e) à votre espace.
              </p>
              <EmailCodeForm onConfirmed={() => setConfirmed(true)} />
              <p>
                Vous ne le voyez pas ? Regardez dans vos courriers indésirables,
                ou renvoyez-le.
              </p>
              <div className='co_wait_actions'>
                <button
                  type='button'
                  className='co_linkbtn'
                  onClick={resend}
                  disabled={resendIn > 0}
                >
                  {resendIn > 0
                    ? `Renvoyer le code (${resendIn} s)`
                    : 'Renvoyer le code'}
                </button>
                <Link href='/espace-pro'>
                  <a className='ob_btn is_ghost'>Continuer sans attendre</a>
                </Link>
              </div>
              {resendNote && <p className='co_ok_note'>{resendNote}</p>}
              {docsNote && <p className='co_ok_note'>{docsNote}</p>}
            </>
          )}
        </div>
      </div>
    )
  }

  const initialValues: Values = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'homme',
    speciality: '',
    phoneNumber: '',
    // The country chosen on the payment page.
    country: recallCheckoutCountry(),
    city: '',
    street: '',
    acceptsLegalAid: false,
    cardId: null,
    cardPro: null,
  }

  return (
    <div className='co_wrap'>
      <div className='co_steps_card ob_card'>
        <RegistrationSteps current={2} />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={schema}
        onSubmit={submit}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          handleSubmit,
          setFieldValue,
        }) => {
          const err = (field: keyof Values) =>
            errors[field] && touched[field] ? (
              <span className='ob_err'>{errors[field] as string}</span>
            ) : null

          return (
            <form onSubmit={handleSubmit} noValidate>
              <div className='ob_card co_panel'>
                <h2 className='co_h'>Votre inscription</h2>
                <p className='co_hint'>
                  Votre paiement est accepté. Dites-nous qui vous êtes et
                  choisissez vos identifiants : c’est le seul formulaire. Vous
                  pourrez tout modifier depuis votre espace.
                </p>

                <div className='ob_grid'>
                  <div className='ob_field'>
                    <span className='ob_label'>Prénom</span>
                    <input
                      className='ob_input'
                      name='firstName'
                      autoComplete='given-name'
                      placeholder='Prénom'
                      value={values.firstName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {err('firstName')}
                  </div>
                  <div className='ob_field'>
                    <span className='ob_label'>Nom</span>
                    <input
                      className='ob_input'
                      name='lastName'
                      autoComplete='family-name'
                      placeholder='Nom'
                      value={values.lastName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {err('lastName')}
                  </div>

                  <div className='ob_field'>
                    <span className='ob_label'>Genre</span>
                    <div className='ob_toggle'>
                      <button
                        type='button'
                        className={values.gender === 'homme' ? 'is_on' : ''}
                        onClick={() => setFieldValue('gender', 'homme')}
                      >
                        Homme
                      </button>
                      <button
                        type='button'
                        className={values.gender === 'femme' ? 'is_on' : ''}
                        onClick={() => setFieldValue('gender', 'femme')}
                      >
                        Femme
                      </button>
                    </div>
                  </div>
                  <div className='ob_field'>
                    <span className='ob_label'>Profession</span>
                    <SelectField
                      name='speciality'
                      label='Profession'
                      inputCls='ob_select'
                      onChangeEvent={(event) => {
                        handleChange(event)
                        if (event.target.value !== Specialities.AVOCAT) {
                          setFieldValue('acceptsLegalAid', false)
                        }
                      }}
                      items={professions}
                      value={values.speciality}
                    />
                    {err('speciality')}
                  </div>

                  <div className='ob_field'>
                    <span className='ob_label'>E-mail professionnel</span>
                    <input
                      className='ob_input'
                      type='email'
                      name='email'
                      autoComplete='email'
                      placeholder='vous@cabinet.com'
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {err('email')}
                  </div>
                  <div className='ob_field'>
                    <span className='ob_label'>Téléphone</span>
                    <PhoneInput
                      inputProps={{ name: 'phoneNumber' }}
                      preferredCountries={['dz', 'fr', 'be', 'tn', 'ma']}
                      onChange={(phone) => setFieldValue('phoneNumber', phone)}
                      onBlur={handleBlur}
                      value={values.phoneNumber}
                    />
                    {err('phoneNumber')}
                  </div>

                  <div className='ob_field'>
                    <span className='ob_label'>Mot de passe</span>
                    <input
                      className='ob_input'
                      type='password'
                      name='password'
                      autoComplete='new-password'
                      placeholder='Au moins 8 caractères'
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {err('password')}
                  </div>
                  <div className='ob_field'>
                    <span className='ob_label'>Confirmer le mot de passe</span>
                    <input
                      className='ob_input'
                      type='password'
                      name='confirmPassword'
                      autoComplete='new-password'
                      value={values.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {err('confirmPassword')}
                  </div>

                  <div className='ob_field'>
                    <span className='ob_label'>Pays d&apos;exercice</span>
                    <SelectField
                      name='country'
                      label='Pays'
                      inputCls='ob_select'
                      onChangeEvent={(event) => {
                        handleChange(event)
                        setFieldValue('city', '')
                        if (!isFranceCountry(event.target.value)) {
                          setFieldValue('acceptsLegalAid', false)
                        }
                      }}
                      items={countries}
                      value={values.country}
                    />
                    {err('country')}
                  </div>
                  <div className='ob_field'>
                    <span className='ob_label'>Ville</span>
                    <SelectField
                      name='city'
                      label='Ville'
                      inputCls='ob_select'
                      parent='country'
                      parentValue={values.country}
                      onChangeEvent={handleChange}
                      items={cities}
                      value={values.city}
                    />
                    {err('city')}
                  </div>

                  <div className='ob_field ob_full'>
                    <span className='ob_label'>
                      Adresse du cabinet <small>(facultatif)</small>
                    </span>
                    <input
                      className='ob_input'
                      name='street'
                      placeholder='Rue, quartier…'
                      value={values.street}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                  </div>

                  {values.speciality === Specialities.AVOCAT &&
                    isFranceCountry(values.country) && (
                      <div className='ob_full ob_box'>
                        <label className='ob_check'>
                          <input
                            type='checkbox'
                            name='acceptsLegalAid'
                            checked={values.acceptsLegalAid}
                            onChange={handleChange}
                          />
                          <span>
                            J&apos;accepte les dossiers d&apos;
                            <strong>aide juridictionnelle</strong>. Cette option
                            est réservée aux avocats exerçant en France.
                          </span>
                        </label>
                      </div>
                    )}
                </div>

                {wantsCard && (
                  <div
                    className={`ob_docs${isSuits ? '' : ' is_optional'}`}
                    style={{ marginTop: 20 }}
                  >
                    <p>
                      {isSuits
                        ? 'Suits est le plan « professionnel vérifié » : joignez vos pièces. Votre profil apparaîtra dans l’annuaire une fois vérifié par notre équipe.'
                        : 'Vous pouvez joindre votre carte professionnelle — facultatif, mais elle rassure les justiciables sur votre qualité de professionnel.'}
                    </p>
                    <div className='ob_grid'>
                      {isSuits && (
                        <div className='ob_field'>
                          <span className='ob_label'>
                            Carte d&apos;identité
                          </span>
                          <input
                            className='ob_file'
                            type='file'
                            accept='image/*,application/pdf'
                            onChange={(event) =>
                              setFieldValue(
                                'cardId',
                                event.currentTarget.files?.[0] ?? null,
                              )
                            }
                          />
                        </div>
                      )}
                      <div className='ob_field'>
                        <span className='ob_label'>
                          Carte professionnelle{' '}
                          {!isSuits && <small>(facultatif)</small>}
                        </span>
                        <input
                          className='ob_file'
                          type='file'
                          accept='image/*,application/pdf'
                          onChange={(event) =>
                            setFieldValue(
                              'cardPro',
                              event.currentTarget.files?.[0] ?? null,
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {submitError && (
                  <p className='ob_alert' role='alert'>
                    {submitError}{' '}
                    {/existe déjà|enregistrée/i.test(submitError) && (
                      <Link href='/espace-cabinet'>
                        <a>Se connecter</a>
                      </Link>
                    )}
                  </p>
                )}

                <div className='ob_nav'>
                  <span />
                  <button
                    type='submit'
                    className='ob_btn is_cta'
                    disabled={saving}
                  >
                    {saving ? <FaSpinner className='fa-spin' /> : <LuRocket />}
                    {saving ? 'Enregistrement…' : 'Terminer mon inscription'}
                  </button>
                </div>
              </div>
            </form>
          )
        }}
      </Formik>
    </div>
  )
}

export default ProfileStep
