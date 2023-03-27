import { Field, Form, Formik } from 'formik'
import Link from 'next/link'
import PhoneInput from 'react-phone-input-2'

import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'

import 'react-phone-input-2/lib/high-res.css'
import { validateClientInfo } from './validationSchema'

type Props = {
  plans: Product[]
  initialValues: ProductRequest
  updateRequest: (p: ProductRequest) => void
}
const ClientInfoStep = (props: Props) => {
  const { plans, initialValues, updateRequest } = props

  return (
    <Formik
      enableReinitialize
      initialValues={{ ...initialValues }}
      validationSchema={validateClientInfo}
      onSubmit={(values: ProductRequest) => {
        const { client, job, acceptTerms } = values
        updateRequest({
          client,
          job: { ...job, productId: '', meta: {} },
          payment: { amount: 0 },
          acceptTerms,
        })
      }}
    >
      {({ values, errors, handleChange, handleBlur, setFieldValue }) => (
        <Form>
          <div className='row'>
            <div className='col-lg-12'>
              <h4>Nos offres</h4>
              <p>
                Veuillez sélectionner à travers ce formulaire le service
                qu&apos;il vous faut
              </p>
              <div className='form-group text_box'>
                <Field as="select"
                  className='select-css'
                  name='job.productSlug'
                >
                  <option value=''>
                    Sélectionnez la prestation souhaitée*
                  </option>
                  {plans &&
                    plans.map(
                      (plan) =>
                        plan.live && (
                          <option value={plan.slug} key={plan.id}>
                            {plan.displayName} - {plan.subtitle}
                          </option>
                        ),
                    )}
                </Field>
                {errors.job?.productSlug && (
                  <div className='error_msg_input'>
                    {errors.job.productSlug}
                  </div>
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

            {['laide-juridictionnelle', 'e-consultation'].includes(
              values.job.productSlug,
            ) && (
              <div className='col-lg-12'>
                <div className='form-group text_box'>
                  <p>
                    Votre question (1000 caractères, soit environ 10 lignes
                    maximum)
                  </p>
                  <Field as='textarea'
                    className='message'
                    name='job.message'
                    id='message'
                    cols={30}
                    rows={10}
                    placeholder='Votre Question...'
                  ></Field>
                  {errors.job?.message && (
                    <div className='error_msg_input'>{errors.job.message}</div>
                  )}
                </div>
              </div>
            )}

            <div className='col-md-12 col-sm-12 form-group text_box'>
              <div className=' remember'>
                <label className='checkbox'>
                  <input
                    type='checkbox'
                    name='acceptTerms'
                    className='checkmark'
                    onChange={handleChange}
                    onBlur={handleBlur}
                    checked={values.acceptTerms}
                  />
                  <span className='checkmark'></span>
                  <span className='label_text'>
                    J&apos;accepte&nbsp; les
                    <Link href='/conditions'>
                      conditions d&apos;utilisation
                    </Link>{' '}
                    et
                    <Link href='/termes'> la charte professionnelle </Link>
                  </span>
                  {errors.acceptTerms && (
                    <div className='error_msg_input'>{errors.acceptTerms}</div>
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
