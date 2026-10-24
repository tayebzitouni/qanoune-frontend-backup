import { Formik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuCheck, LuMail, LuRocket } from 'react-icons/lu'
import PhoneInput from 'react-phone-input-2'
import * as Yup from 'yup'

import AccountAPI, { AccountError } from '@/api/account.api'
import Specialities from '@/api/enums/specialities.enum'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import { ProAccount } from '@/api/models/proAccount'
import SpaceAPI from '@/api/space.api'
import RegistrationSteps from '@/components/Checkout/RegistrationSteps'
import { pendingPayment } from '@/components/EspacePro/paymentGate'
import {
  toProfileForm,
  toUpdatePayload,
} from '@/components/EspacePro/profileMapping'
import SelectField from '@/components/SelectField'
import { signInHref, useSession } from '@/components/session/SessionProvider'

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  /** The page was opened on the e-mail step (the link survives a reload). */
  emailStep: boolean
}

type Values = {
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
  speciality: Yup.string().required('Ce champ est requis'),
  phoneNumber: Yup.string().required('Ce champ est requis').min(3),
  country: Yup.string().required('Ce champ est requis'),
  city: Yup.string().required('Ce champ est requis'),
  street: Yup.string(),
})

const isFranceCountry = (value: string): boolean =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase() ===
    'france' || value.toLowerCase() === 'fra'

/** The plan the account is on: the active one, else the last one chosen. */
const planOf = (account: ProAccount): string | null => {
  const subscriptions = (account.planSubscriptions ?? []).filter(
    (subscription) => !subscription.canceledAt,
  )
  const active = subscriptions.find((entry) => entry.status === 'succeed')
  return (active ?? subscriptions[subscriptions.length - 1])?.plan?.name ?? null
}

const POLL_MS = 4000
const RESEND_SECONDS = 30

/**
 * The step after a successful payment: the cabinet's profile, then the e-mail
 * confirmation that opens the space.
 *
 * The profile is saved through the same endpoints as the space's own profile
 * editor, so what is asked here is what the editor shows afterwards. The e-mail
 * step waits for the click on the link — it moves on by itself the moment the
 * address is confirmed, from whichever device the message was opened on.
 */
const ProfileStep = ({ countries, cities, professions, emailStep }: Props) => {
  const router = useRouter()
  const { session, loading: sessionLoading } = useSession()

  const [account, setAccount] = useState<ProAccount | null>(null)
  const [stage, setStage] = useState<'loading' | 'form' | 'email'>('loading')
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

  const [confirmed, setConfirmed] = useState(false)
  const [resendIn, setResendIn] = useState(0)
  const [resendNote, setResendNote] = useState('')

  const accountType = session?.accountType?.toUpperCase() ?? ''
  const signedIn = !sessionLoading && Boolean(session) && accountType === 'PRO'

  // Nobody signed in has a profile to complete; a client has their own space.
  useEffect(() => {
    if (sessionLoading) return
    if (!session) router.replace(signInHref('/inscription/profil'))
    else if (accountType === 'CLIENT') router.replace('/mon-espace')
    else if (accountType === 'ADMIN') window.location.assign('/admin')
  }, [sessionLoading, session, accountType, router])

  useEffect(() => {
    if (!signedIn) return undefined
    let cancelled = false
    AccountAPI.getMine()
      .then((mine) => {
        if (cancelled) return
        setAccount(mine)
        // An offer not yet paid holds the space on the payment, not the profile.
        if (pendingPayment(mine)) {
          router.replace('/espace-pro')
          return
        }
        const complete = Boolean(mine.profession?.trim())
        if (complete && !emailStep) {
          router.replace('/espace-pro')
          return
        }
        setStage(complete ? 'email' : 'form')
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(
          error instanceof AccountError
            ? error.message
            : 'Impossible de charger votre profil',
        )
      })
    return () => {
      cancelled = true
    }
    // The page is read once on arrival: moving to the e-mail step later changes the
    // router, and must not read it again and send a finished profile to the space.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn])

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
      setResendNote('Le message vient d’être renvoyé.')
      setResendIn(RESEND_SECONDS)
    } catch (error) {
      setResendNote(
        error instanceof AccountError
          ? error.message
          : 'Le message n’a pas pu être renvoyé.',
      )
    }
  }, [])

  const base = account ? toProfileForm(account) : null
  const plan = account ? planOf(account) : null
  const isSuits = plan === 'plan-suits'

  const submit = async (values: Values) => {
    if (!account || !base) return
    setSubmitError('')

    if (isSuits && (!values.cardId || !values.cardPro)) {
      setSubmitError(
        'Pour le plan Suits, la carte d’identité et la carte professionnelle sont requises.',
      )
      return
    }

    setSaving(true)
    try {
      const form = {
        ...base,
        sex: values.gender,
        profession: values.speciality,
        phone: values.phoneNumber,
        remote: false,
        address: {
          street: values.street,
          zipcode: base.address.zipcode,
          city: values.city,
          country: values.country,
        },
      }
      await AccountAPI.updateMine({
        ...toUpdatePayload(form, account, { includeAddress: true }),
        // Only a lawyer practising in France can take legal-aid cases.
        acceptsLegalAid:
          values.speciality === Specialities.AVOCAT &&
          isFranceCountry(values.country) &&
          values.acceptsLegalAid,
      })
      if (values.cardId)
        await SpaceAPI.uploadDocument('identity', values.cardId)
      if (values.cardPro) {
        await SpaceAPI.uploadDocument('professional', values.cardPro)
      }
      await AccountAPI.sendEmailConfirmation()
      setResendIn(RESEND_SECONDS)
      setStage('email')
      router.replace('/inscription/profil?etape=email', undefined, {
        shallow: true,
      })
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Votre profil n’a pas pu être enregistré',
      )
    }
    setSaving(false)
  }

  if (loadError) {
    return (
      <div className='co_wrap'>
        <div className='ob_card co_panel'>
          <p className='ob_alert' role='alert'>
            {loadError}
          </p>
        </div>
      </div>
    )
  }

  if (stage === 'loading' || !base) {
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
                Nous avons envoyé un lien de confirmation à{' '}
                <strong>{base.email || session?.email}</strong>. Ouvrez le
                message et cliquez sur le bouton : vous serez ensuite conduit(e)
                à votre espace.
              </p>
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
                    ? `Renvoyer le message (${resendIn} s)`
                    : 'Renvoyer le message'}
                </button>
                <Link href='/espace-pro'>
                  <a className='ob_btn is_ghost'>Continuer sans attendre</a>
                </Link>
              </div>
              {resendNote && <p className='co_ok_note'>{resendNote}</p>}
            </>
          )}
        </div>
      </div>
    )
  }

  const initialValues: Values = {
    gender: base.sex === 'femme' ? 'femme' : 'homme',
    speciality: base.profession,
    phoneNumber: base.phone,
    country: base.address.country,
    city: base.address.city,
    street: base.address.street,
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
                <h2 className='co_h'>Le profil de votre cabinet</h2>
                <p className='co_hint'>
                  Votre paiement est accepté. Ces informations nous permettent
                  de présenter votre cabinet ; vous pourrez les modifier depuis
                  votre espace.
                </p>

                <div className='ob_grid'>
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
                  <div className='ob_field'>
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

                {(isSuits || plan === 'plan-oustad') && (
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
                    {submitError}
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
