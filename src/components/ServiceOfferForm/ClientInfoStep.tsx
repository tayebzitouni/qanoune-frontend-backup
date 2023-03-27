import { Form, Formik } from 'formik'
import Link from 'next/link'
import PhoneInput from 'react-phone-input-2'

import { Product } from '@/api/models/product'

import 'react-phone-input-2/lib/high-res.css'
import { RequestData, validateClientInfo } from './validationSchema'


type Props = {
  plans: Product[]
  initialValues: RequestData
  handleSubmit: (p: RequestData) => void
}
const ClientInfoStep = (props: Props) => {
  const { plans, initialValues, handleSubmit } = props

  return (
    <Formik
      enableReinitialize
      initialValues={{ ...initialValues }}
      validationSchema={validateClientInfo}
      onSubmit={(values: RequestData) => {
        handleSubmit(values)
      }}
    >
      {({
        values,
        errors,
        handleChange,
        handleBlur,
        setFieldValue,
      }) => (
        <Form>
          <div className='row'>
            <div className='col-lg-12'>
              <h4>Nos offres</h4>
              <p>
                Veuillez sélectionner à travers ce formulaire le service qu&apos;il
                vous faut
              </p>
              <div className='form-group text_box'>
                <select
                  className='select-css'
                  name='planSlug'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.planSlug}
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
                </select>
                {errors.planSlug ? (
                  <div className='error_msg_input'>{errors.planSlug}</div>
                ) : null}
              </div>
            </div>
            <div className='col-lg-6'>
              <div className='form-group text_box'>
                <input
                  type='text'
                  id='firstName'
                  name='firstName'
                  placeholder='Prénom'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.firstName}
                />
                {errors.firstName ? (
                  <div className='error_msg_input'>{errors.firstName}</div>
                ) : null}
              </div>
            </div>
            <div className='col-lg-6'>
              <div className='form-group text_box'>
                <input
                  type='text'
                  id='lastName'
                  name='lastName'
                  placeholder='Nom'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.lastName}
                />
                {errors.lastName ? (
                  <div className='error_msg_input'>{errors.lastName}</div>
                ) : null}
              </div>
            </div>
            <div className='col-lg-6'>
              <div className='form-group text_box'>
                <input
                  type='text'
                  name='email'
                  id='email'
                  placeholder='Email'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.email}
                />
                {errors.email ? (
                  <div className='error_msg_input'>{errors.email}</div>
                ) : null}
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
                  setFieldValue('phoneNumber', phoneNumber)
                }
                onBlur={handleBlur}
                value={values.phoneNumber}
              />
              {errors.phoneNumber ? (
                <div className='error_msg_input'>{errors.phoneNumber}</div>
              ) : null}
            </div>

            {['laide-juridictionnelle', 'e-consultation'].includes(
              values.planSlug,
            ) && (
              <div className='col-lg-12'>
                <div className='form-group text_box'>
                  <p>
                    Votre question (1000 caractères, soit environ 10 lignes
                    maximum)
                  </p>
                  <textarea
                    className='message'
                    name='message'
                    id='message'
                    cols={30}
                    rows={10}
                    placeholder='Votre Question...'
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.message}
                  ></textarea>
                  {errors.message ? (
                    <div className='error_msg_input'>{errors.message}</div>
                  ) : null}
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
                  {errors.acceptTerms ? (
                    <div className='error_msg_input'>{errors.acceptTerms}</div>
                  ) : null}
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
