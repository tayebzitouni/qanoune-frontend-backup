import { Formik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { PopupModal, useCalendlyEventListener } from 'react-calendly'
import { FaSpinner } from 'react-icons/fa'
import PhoneInput from 'react-phone-input-2'

import api from '@/api'
import Countries from '@/api/enums/country.enum'
import Gender from '@/api/enums/gender.enum'
import Specialities from '@/api/enums/specialities.enum'
import { Registration } from '@/api/models/auth'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import { Product } from '@/api/models/product'
import SelectField from '@/components/SelectField'
import CustomModal from '@/components/UI/CustomModal'

import validationSchema from './validationSchema'

type FormValues = {
  firstName: string
  lastName: string
  speciality: string
  email: string
  phoneNumber: string
  gender: Gender
  country: string
  city: string
  street: string
  productId: string
  acceptTerms: boolean
}

const calenldyMaps = {
  'plan-oustad': 'https://calendly.com/qanoune42/30min',
  'plan-suits': 'https://calendly.com/qanoune42/20min',
}

const getCalendlyUrl = (plan: string): string | undefined => {
  return calenldyMaps[plan]
}

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  plans: Product[]
}

const SignupForm = ({ plans, countries, cities, professions }: Props) => {
  const [modal, setModal] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [calendlyUrl, setCalendlyUrl] = useState<string>()
  const [formVals, setFormVals] = useState<Registration>()

  const [errorAlert, setErrorAlert] = useState<string>()
  const [popup, setPopup] = useState<boolean>(false)
  const router = useRouter()

  const onSuccess = () => {
    setModal(false)
    router.push('/login')
  }

  const doSubmit = async (payload: Registration) => {
    setErrorAlert('')
    try {
      await api.register(payload)
      setModal(true)
    } catch (error) {
      let msg = "Une erreur s'est produite. Veuillez contacter Qanoune"
      if (error instanceof Error) msg = error.message
      setErrorAlert(msg)
    }
    setLoading(false)
  }

  const onEventScheduled = async (event) => {
    const payload = formVals
    if (event.data.payload.event === 'calendly.event_scheduled') {
      payload.calendlyEvent = event.data.payload.event.uri as string
    }
    doSubmit(payload)
  }

  useCalendlyEventListener({
    onEventScheduled,
  })

  const handleCreateAccountClick = async (values: FormValues) => {
    setLoading(true)
    const {
      email,
      firstName,
      lastName,
      speciality,
      phoneNumber,
      productId,
      gender,
      country,
      city,
      street,
    } = values

    const choosenPlan = plans.find((item) => {
      return item.id === productId
    })

    setCalendlyUrl(getCalendlyUrl(choosenPlan.slug))

    const payload = {
      email,
      firstName,
      lastName,
      speciality: speciality as Specialities,
      gender,
      phoneNumber,
      productId: productId,
      addresses: [{ country: country as Countries, city, street }],
    }
    setFormVals(payload)

    if (calendlyUrl) {
      setPopup(true)
      setLoading(false)
    } else {
      doSubmit(payload)
    }
  }

  const signupInitialValue: FormValues = {
    firstName: '',
    lastName: '',
    speciality: '',
    email: '',
    phoneNumber: '',
    gender: Gender.MALE,
    country: '',
    city: '',
    street: '',
    productId: '',
    acceptTerms: false,
  }

  return (
    <div className='sign_info col-lg-8'>
      <div className='login_info'>
        <Formik
          initialValues={signupInitialValue}
          validationSchema={validationSchema}
          enableReinitialize={true}
          onSubmit={async (values, actions) => {
            await handleCreateAccountClick(values)
            actions.resetForm()
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
          }) => (
            <form onSubmit={handleSubmit} className='login-form sign-in-form'>
              <div className='row'>
                <div className='col-md-6 col-sm-12 form-group text_box'>
                  <input
                    type='text'
                    className='form-control'
                    id='firstName'
                    name='firstName'
                    placeholder='Prénom'
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.firstName}
                  />
                  {errors.firstName && touched.firstName ? (
                    <div className='error_msg_input'>{errors.firstName}</div>
                  ) : null}
                </div>
                <div className='col-md-6 col-sm-12 form-group text_box'>
                  <input
                    type='text'
                    className='form-control'
                    id='lastName'
                    name='lastName'
                    placeholder='Nom'
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.lastName}
                  />
                  {errors.lastName && touched.lastName ? (
                    <div className='error_msg_input'>{errors.lastName}</div>
                  ) : null}
                </div>
                <div className='col-md-6 col-sm-12 form-group text_box'>
                  <div className='switch-field'>
                    <input
                      type='radio'
                      name='gender'
                      value={Gender.MALE}
                      id={Gender.MALE}
                      onChange={() => setFieldValue('gender', Gender.MALE)}
                      checked={values.gender === Gender.MALE}
                    />
                    <label htmlFor='homme'>Homme</label>
                    <input
                      type='radio'
                      name='gender'
                      value={Gender.FEMALE}
                      id={Gender.FEMALE}
                      onChange={() => setFieldValue('gender', Gender.FEMALE)}
                      checked={values.gender === Gender.FEMALE}
                    />
                    <label htmlFor='femme'>Femme</label>
                  </div>
                </div>
                <div className='col-md-6 col-sm-12 form-group text_box'>
                  <SelectField
                    label='Profession'
                    name='speciality'
                    inputCls='form-control select-css'
                    onChangeEvent={handleChange}
                    items={professions}
                    value={values.speciality}
                  />

                  {errors.speciality && touched.speciality ? (
                    <div className='error_msg_input'>{errors.speciality}</div>
                  ) : null}
                </div>
                <div className='col-md-6 col-sm-6 form-group text_box'>
                  <input
                    type='text'
                    className='form-control'
                    id='email'
                    placeholder='Email'
                    name='email'
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.email}
                  />
                  {errors.email && touched.email ? (
                    <div className='error_msg_input'>{errors.email}</div>
                  ) : null}
                </div>
                <div className='col-md-6 col-sm-12 '>
                  <PhoneInput
                    placeholder='Téléphone'
                    inputProps={{
                      name: 'phoneNumber',
                    }}
                    preferredCountries={['dz', 'fr', 'tn', 'ma']}
                    onChange={(phone) => setFieldValue('phoneNumber', phone)}
                    onBlur={handleBlur}
                    value={values.phoneNumber}
                  />
                  {errors.phoneNumber && touched.phoneNumber ? (
                    <div className='error_msg_input'>{errors.phoneNumber}</div>
                  ) : null}
                </div>
                <div className='col-md-6 col-sm-6 form-group text_box'>
                  <SelectField
                    label='Pays'
                    name='country'
                    inputCls='form-control select-css'
                    onChangeEvent={handleChange}
                    items={countries}
                    value={values.country}
                  />
                  {errors.country && touched.country ? (
                    <div className='error_msg_input'>{errors.country}</div>
                  ) : null}
                </div>
                <div className='col-md-6 col-sm-6 form-group text_box'>
                  <SelectField
                    label='Ville'
                    name='city'
                    inputCls='form-control select-css'
                    parent='country'
                    parentValue={values.country}
                    onChangeEvent={handleChange}
                    items={cities}
                    value={values.city}
                  />
                  {errors.city && touched.city ? (
                    <div className='error_msg_input'>{errors.city}</div>
                  ) : null}
                </div>
                <div className='col-md-12 col-sm-12 form-group text_box'>
                  <input
                    type='text'
                    className='form-control'
                    id='street'
                    placeholder='Adresse'
                    name='street'
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.street}
                  />
                  {errors.street && touched.street ? (
                    <div className='error_msg_input'>{errors.street}</div>
                  ) : null}
                </div>
                <div className='col-md-12 col-sm-12 form-group text_box'>
                  <SelectField
                    label='Choisissez un plan'
                    name='productId'
                    valueField='id'
                    inputCls='form-control select-css'
                    onChangeEvent={handleChange}
                    items={plans}
                    value={values.productId}
                  />
                  {errors.productId && touched.productId ? (
                    <div className='error_msg_input'>{errors.productId}</div>
                  ) : null}
                </div>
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
                        J&apos;accepte les&nbsp;
                        <Link href='Conditions'>
                          conditions d&apos;utilisation
                        </Link>
                        &nbsp;et&nbsp;
                        <Link href='Terms'>la charte professionnelle</Link>
                      </span>
                      {errors.acceptTerms && touched.acceptTerms ? (
                        <div className='error_msg_input'>
                          {errors.acceptTerms}
                        </div>
                      ) : null}
                    </label>
                  </div>
                </div>

                <hr />
                {errorAlert && (
                  <div
                    className='col-md-12 col-sm-12 form-group text_box'
                    style={{ color: 'red', fontWeight: 'bold' }}
                  >
                    {errorAlert}
                  </div>
                )}
              </div>
              <div className='text-right '>
                <button type='submit' className='btn_three'>
                  {loading ? (
                    <>
                      <FaSpinner />
                      <span className='sr-only'>Chargement...</span>
                    </>
                  ) : (
                    `S'inscrire`
                  )}
                </button>

                <div className='text-center mt-5 d-flex justify-content-center'>
                  <div>
                    Avez-vous déjà un compte ?&nbsp;
                    <Link href='/login' className='ml-2'>
                      Connectez-vous
                    </Link>
                  </div>
                </div>
              </div>
            </form>
          )}
        </Formik>
      </div>
      <PopupModal
        url={calendlyUrl}
        pageSettings={{
          backgroundColor: 'ffffff',
          hideEventTypeDetails: true,
          hideLandingPageDetails: true,
          primaryColor: '070f8b',
          textColor: '4d5055',
        }}
        utm={{
          utmCampaign: 'Qanoune Pro',
          utmContent: 'Pro registration',
          utmMedium: 'web',
          utmSource: 'Website',
        }}
        prefill={{
          email: formVals?.email,
          firstName: formVals?.firstName,
          lastName: formVals?.lastName,
          name: `${formVals?.firstName} ${formVals?.lastName}`,
          customAnswers: {},
        }}
        onModalClose={() => setPopup(false)}
        open={popup}
        rootElement={
          typeof window !== 'undefined'
            ? document.getElementById('__next')
            : null
        }
      />
      <CustomModal
        status='success'
        title='Inscription enregistrée'
        open={modal}
        onClose={() => {
          onSuccess()
        }}
      >
        <p>
          Votre inscription a bien été enregistrée. Veuillez patienter
          jusqu&apos;à la validation de vos informations par
          l&apos;administrateur. Un e-mail de confirmation vous sera envoyé une
          fois votre compte validé.
        </p>
        <Link href={{ pathname: '/' }}>Retour à l&apos;accueil</Link>
      </CustomModal>
    </div>
  )
}

export default SignupForm
