import { Field, Form, Formik } from 'formik'
import Link from 'next/link'
import React from 'react'
import { useState } from 'react'
import PhoneInput from 'react-phone-input-2'

import { isComingSoonPlan } from '@/api/comingSoon'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'

import 'react-phone-input-2/lib/high-res.css'
import { validateClientInfo } from './validationSchema'

type Props = {
  plans: Product[]
  next: (to?: number) => void
  initialValues: ProductRequest
  updateRequest: (p: ProductRequest) => void
  countries: FlatCountry[]
  cities: FlatCity[]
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
  const { plans, next, initialValues, updateRequest, countries, cities } = props
  const [selectedPlanId, setSelectedPlanId] = useState(
    initialValues.job.productId,
  )
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId)
  const visiblePlans = plans
    .filter((plan) => plan.live && !isComingSoonPlan(plan.slug))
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

    const currentPlan = plans.find((plan) => plan.id === job.productId)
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
      {({ values, errors, handleBlur, setFieldValue }) => (
        <Form>
          <div className='row'>
            <div className='col-lg-12'>
              <h4>Nos offres</h4>
              <p>
                Veuillez sélectionner à travers ce formulaire le service
                qu&apos;il vous faut
              </p>
              <div className='form-group text_box'>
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
                      {plan.displayName} — {plan.subtitle}
                    </option>
                  ))}
                </Field>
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
                  placeholder='Nom'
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
                  type='text'
                  name='client.email'
                  id='email'
                  placeholder='Email'
                />
                {errors.client?.email && (
                  <div className='error_msg_input'>{errors.client.email}</div>
                )}
              </div>
            </div>
            <div className='col-lg-6'>
              <PhoneInput
                placeholder='Téléphone'
                inputProps={{
                  name: 'phoneNumber',
                }}
                preferredCountries={['dz', 'fr', 'tn', 'ma']}
                onChange={(phoneNumber) =>
                  setFieldValue('client.phoneNumber', phoneNumber)
                }
                onBlur={handleBlur}
                value={values.client.phoneNumber}
              />
              {errors.client?.phoneNumber && (
                <div className='error_msg_input'>
                  {errors.client.phoneNumber}
                </div>
              )}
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
                    {errors.client?.password && (
                      <div className='error_msg_input'>
                        {errors.client.password}
                      </div>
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
                      <div className='error_msg_input'>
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
          <div className='text-right'>
            <button type='submit' className='btn_blue btn_three'>
              Continuer
            </button>
          </div>
        </Form>
      )}
    </Formik>
  )
}

export default ClientInfoStep
