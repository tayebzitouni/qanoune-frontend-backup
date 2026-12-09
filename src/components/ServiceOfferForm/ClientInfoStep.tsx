import { Field, Form, Formik } from 'formik'
import Link from 'next/link'
import React from 'react'
import { useState } from 'react'

import BookingAPI from '@/api/booking.api'
import { isComingSoonPlan } from '@/api/comingSoon'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { planPriceLabel } from '@/api/planPricing'
import IndicatifPhone from '@/components/Phone/IndicatifPhone'
import GoogleSignInButton from '@/components/session/GoogleSignInButton'

import { validateClientInfo } from './validationSchema'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Props = {
  plans: Product[]
  next: (to?: number) => void
  initialValues: ProductRequest
  updateRequest: (p: ProductRequest) => void
  countries: FlatCountry[]
  cities: FlatCity[]
  /** When set (from ?plan=…), only this offer is shown and cannot be changed. */
  lockedPlanId?: string | null
  /**
   * The account behind this form already exists (created and signed in on an
   * earlier pass): nothing is created or checked again.
   */
  accountReady?: boolean
  /**
   * Creates the account and sends the confirmation code. Returns a sentence when
   * it failed, null when it worked. Asked only for a client subscription.
   */
  onRegister?: (values: ProductRequest) => Promise<string | null>
  /**
   * "Continuer avec Google" instead of the form: given Google's ID token and the
   * offer being bought. Returns a sentence when it failed, null when it worked
   * (the person is then signed in and goes on to the payment).
   */
  onGoogle?: (credential: string, planSlug?: string) => Promise<string | null>
}

const OFFER_ORDER = [
  'e-consultation',
  'e-orientation',
  'abonnement-particulier',
  'abonnement-start-up',
  'abonnement-entreprises-pme-mpi-tpe',
  'laide-juridictionnelle',
]

const ClientInfoStep = (props: Props) => {
  const {
    plans,
    next,
    initialValues,
    updateRequest,
    countries,
    cities,
    lockedPlanId = null,
    accountReady = false,
    onRegister,
    onGoogle,
  } = props
  const [registerError, setRegisterError] = useState('')
  const [selectedPlanId, setSelectedPlanId] = useState(
    lockedPlanId || initialValues.job.productId,
  )
  const [emailTaken, setEmailTaken] = useState(false)
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId)

  const checkEmail = async (raw: string) => {
    const email = raw.trim()
    if (accountReady) return
    if (!EMAIL_RE.test(email)) {
      setEmailTaken(false)
      return
    }
    setEmailTaken(await BookingAPI.emailHasAccount(email))
  }
  const visiblePlans = plans
    .filter((plan) => plan.live && !isComingSoonPlan(plan.slug))
    .filter((plan) => !lockedPlanId || plan.id === lockedPlanId)
    .sort((left, right) => {
      const leftIndex = OFFER_ORDER.indexOf(left.slug)
      const rightIndex = OFFER_ORDER.indexOf(right.slug)
      return (
        (leftIndex === -1 ? OFFER_ORDER.length : leftIndex) -
          (rightIndex === -1 ? OFFER_ORDER.length : rightIndex) ||
        left.rank - right.rank
      )
    })
  const requiresClientAccount =
    selectedPlan?.slug === 'abonnement-particulier' ||
    selectedPlan?.slug?.startsWith('abonnement-') ||
    selectedPlan?.slug === 'e-orientation'

  const handleSubmit = async (values: ProductRequest) => {
    const { client, job, acceptTerms, acceptPrivacy } = values

    // Refuse before the rest of the funnel: the payment step used to be the
    // first place "Il existe déjà un compte…" appeared.
    if (!accountReady && EMAIL_RE.test(client.email.trim())) {
      const taken = await BookingAPI.emailHasAccount(client.email.trim())
      setEmailTaken(taken)
      if (taken) return
    }

    const currentPlan = plans.find((plan) => plan.id === job.productId)

    // A client subscription opens the account now and sends the six-digit code:
    // the next screen asks for it, so the address is proven to be theirs before
    // the recap and the payment.
    if (
      !accountReady &&
      onRegister &&
      currentPlan?.slug?.startsWith('abonnement-')
    ) {
      setRegisterError('')
      const failure = await onRegister(values)
      if (failure) {
        setRegisterError(failure)
        return
      }
    }

    updateRequest({
      client,
      job: {
        ...job,
        meta: { ...(job.meta || {}), purchaseKind: currentPlan?.slug || '' },
      },
      payment: { amount: currentPlan.price || 0 },
      // The payload keeps its meaning: CGU and privacy policy both accepted.
      acceptTerms: acceptTerms && Boolean(acceptPrivacy),
      acceptPrivacy: Boolean(acceptPrivacy),
      acceptSales: values.acceptSales,
    })
    // Matching answers already came from the orientation assistant. Skip the
    // obsolete feature-price choice and continue to the normal recap/payment.
    next(currentPlan?.slug === 'e-orientation' ? 2 : undefined)
  }

  return (
    <Formik
      enableReinitialize
      initialValues={{ ...initialValues }}
      validationSchema={validateClientInfo(requiresClientAccount)}
      onSubmit={handleSubmit}
    >
      {({ values, errors, handleBlur, setFieldValue, isSubmitting }) => (
        <Form>
          <div className='row'>
            <div className='col-lg-12'>
              <h4>Nos offres</h4>
              {lockedPlanId && selectedPlan ? (
                <p>
                  Offre sélectionnée :{' '}
                  <strong>{selectedPlan.displayName}</strong>
                </p>
              ) : (
                <p>
                  Veuillez sélectionner à travers ce formulaire le service
                  qu&apos;il vous faut
                </p>
              )}
              <div className='form-group text_box'>
                {lockedPlanId ? (
                  <>
                    <Field type='hidden' name='job.productId' />
                    <input
                      className='select-css'
                      type='text'
                      readOnly
                      disabled
                      value={selectedPlan ? selectedPlan.displayName : ''}
                      aria-label='Offre sélectionnée'
                    />
                  </>
                ) : (
                  <Field
                    as='select'
                    className='select-css'
                    name='job.productId'
                    onChange={(event) => {
                      setSelectedPlanId(event.target.value)
                      setFieldValue('job.productId', event.target.value)
                    }}
                  >
                    <option value=''>
                      Sélectionnez la prestation souhaitée*
                    </option>
                    {visiblePlans.map((plan) => (
                      <option value={plan.id} key={plan.id}>
                        {plan.displayName} —{' '}
                        {planPriceLabel(plan, values.client.country)}
                      </option>
                    ))}
                  </Field>
                )}
                {errors.job?.productId && (
                  <div className='error_msg_input'>{errors.job.productId}</div>
                )}
              </div>
            </div>
            <div className='col-lg-6'>
              <div className='form-group text_box'>
                <Field
                  type='text'
                  id='firstName'
                  name='client.firstName'
                  placeholder='Prénom'
                />
                {errors.client?.firstName && (
                  <div className='error_msg_input'>
                    {errors.client.firstName}
                  </div>
                )}
              </div>
            </div>
            <div className='col-lg-6'>
              <div className='form-group text_box'>
                <Field
                  type='text'
                  id='lastName'
                  name='client.lastName'
                  placeholder='Nom de famille'
                />
                {errors.client?.lastName && (
                  <div className='error_msg_input'>
                    {errors.client.lastName}
                  </div>
                )}
              </div>
            </div>
            {requiresClientAccount && (
              <>
                <div className='col-lg-6'>
                  <div className='form-group text_box'>
                    <Field
                      as='select'
                      className='select-css'
                      name='client.country'
                      onChange={(event) => {
                        setFieldValue('client.country', event.target.value)
                        setFieldValue('client.city', '')
                      }}
                    >
                      <option value=''>Pays*</option>
                      {countries.map((country) => (
                        <option value={country.displayName} key={country.slug}>
                          {country.displayName}
                        </option>
                      ))}
                    </Field>
                    {errors.client?.country && (
                      <div className='error_msg_input'>
                        {errors.client.country}
                      </div>
                    )}
                  </div>
                </div>
                <div className='col-lg-6'>
                  <div className='form-group text_box'>
                    <Field
                      as='select'
                      className='select-css'
                      name='client.city'
                      disabled={!values.client.country}
                    >
                      <option value=''>
                        {values.client.country
                          ? 'Ville*'
                          : 'Choisissez d’abord le pays'}
                      </option>
                      {cities
                        .filter(
                          (city) => city.country === values.client.country,
                        )
                        .map((city) => (
                          <option value={city.displayName} key={city.slug}>
                            {city.displayName}
                          </option>
                        ))}
                    </Field>
                    {errors.client?.city && (
                      <div className='error_msg_input'>
                        {errors.client.city}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
            <div className='col-lg-6'>
              <div className='form-group text_box'>
                <Field
                  type='email'
                  name='client.email'
                  id='email'
                  placeholder='Email'
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                    setEmailTaken(false)
                    setFieldValue('client.email', event.target.value)
                  }}
                  onBlur={(event: React.FocusEvent<HTMLInputElement>) => {
                    handleBlur(event)
                    void checkEmail(event.target.value)
                  }}
                />
                {errors.client?.email && (
                  <div className='error_msg_input'>{errors.client.email}</div>
                )}
                {emailTaken && (
                  <div className='alert alert-warning mt-2' role='alert'>
                    Il existe déjà un compte sous cette adresse e-mail !{' '}
                    <Link
                      href={`/login?next=${encodeURIComponent(
                        '/offre-de-service',
                      )}`}
                    >
                      <a>Connectez-vous</a>
                    </Link>{' '}
                    ou utilisez une autre adresse.
                  </div>
                )}
              </div>
            </div>
            <div className='col-lg-6'>
              <div className='form-group text_box'>
                <IndicatifPhone
                  id='phoneNumber'
                  name='phoneNumber'
                  placeholder='Téléphone'
                  value={values.client.phoneNumber}
                  country={values.client.country}
                  onChange={(phoneNumber) =>
                    setFieldValue('client.phoneNumber', phoneNumber)
                  }
                  onBlur={handleBlur}
                />
                {errors.client?.phoneNumber && (
                  <div className='error_msg_input'>
                    {errors.client.phoneNumber}
                  </div>
                )}
              </div>
            </div>
            {requiresClientAccount && (
              <>
                <div className='col-lg-6'>
                  <div className='form-group text_box'>
                    <Field
                      type='password'
                      name='client.password'
                      placeholder='Mot de passe Mon espace*'
                    />
                    {errors.client?.password ? (
                      <div className='error_msg_input' role='alert'>
                        {errors.client.password}
                      </div>
                    ) : (
                      <small className='text-muted d-block mt-1'>
                        8 caractères minimum, avec au moins une lettre et un
                        chiffre.
                      </small>
                    )}
                  </div>
                </div>
                <div className='col-lg-6'>
                  <div className='form-group text_box'>
                    <Field
                      type='password'
                      name='client.confirmPassword'
                      placeholder='Confirmer le mot de passe*'
                    />
                    {errors.client?.confirmPassword && (
                      <div className='error_msg_input' role='alert'>
                        {errors.client.confirmPassword}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
            <div className='col-md-12 col-sm-12 form-group text_box'>
              <div className=' remember'>
                <label className='checkbox'>
                  <Field
                    type='checkbox'
                    name='acceptTerms'
                    className='checkmark'
                    checked={values.acceptTerms}
                  />
                  <span className='checkmark'></span>
                  <span className='label_text'>
                    J&apos;accepte les{' '}
                    <Link href='/cgu'>
                      <a target='_blank' rel='noopener noreferrer'>
                        conditions générales d&apos;utilisation
                      </a>
                    </Link>
                    .
                  </span>
                  {errors.acceptTerms && (
                    <div className='error_msg_input'>{errors.acceptTerms}</div>
                  )}
                </label>
              </div>
            </div>
            <div className='col-md-12 col-sm-12 form-group text_box'>
              <div className='remember'>
                <label className='checkbox'>
                  <Field
                    type='checkbox'
                    name='acceptPrivacy'
                    className='checkmark'
                  />
                  <span className='checkmark'></span>
                  <span className='label_text'>
                    J&apos;accepte la{' '}
                    <Link href='/confidentialite'>
                      <a target='_blank' rel='noopener noreferrer'>
                        politique de confidentialité
                      </a>
                    </Link>
                    .
                  </span>
                  {errors.acceptPrivacy && (
                    <div className='error_msg_input'>
                      {errors.acceptPrivacy}
                    </div>
                  )}
                </label>
              </div>
            </div>
            <div className='col-md-12 col-sm-12 form-group text_box'>
              <div className='remember'>
                <label className='checkbox'>
                  <Field
                    type='checkbox'
                    name='acceptSales'
                    className='checkmark'
                  />
                  <span className='checkmark'></span>
                  <span className='label_text'>
                    J&apos;accepte les{' '}
                    <Link href='/cgv'>
                      <a target='_blank' rel='noopener noreferrer'>
                        conditions générales de vente
                      </a>
                    </Link>
                    .
                  </span>
                  {errors.acceptSales && (
                    <div className='error_msg_input'>{errors.acceptSales}</div>
                  )}
                </label>
              </div>
            </div>
          </div>
          {registerError && (
            <div className='alert alert-warning' role='alert'>
              {registerError}
            </div>
          )}
          <div className='text-right'>
            <button
              type='submit'
              className='btn_blue btn_three'
              disabled={emailTaken || isSubmitting}
            >
              Continuer
            </button>
          </div>
          {onGoogle && !accountReady && requiresClientAccount && (
            <div className='gs_or'>
              <span>ou</span>
              <GoogleSignInButton
                onCredential={async (credential) => {
                  setRegisterError('')
                  const failure = await onGoogle(credential, selectedPlan?.slug)
                  if (failure) setRegisterError(failure)
                }}
              />
            </div>
          )}
        </Form>
      )}
    </Formik>
  )
}

export default ClientInfoStep
