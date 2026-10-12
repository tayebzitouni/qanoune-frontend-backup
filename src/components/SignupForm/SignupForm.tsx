import { Formik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuArrowLeft, LuArrowRight, LuCheck, LuRocket } from 'react-icons/lu'
import PhoneInput from 'react-phone-input-2'

import api from '@/api'
import Countries from '@/api/enums/country.enum'
import Gender from '@/api/enums/gender.enum'
import Specialities from '@/api/enums/specialities.enum'
import { Registration } from '@/api/models/auth'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import { Product } from '@/api/models/product'
import { isDinarCountry, planPriceLabel } from '@/api/planPricing'
import SelectField from '@/components/SelectField'
import { useSession } from '@/components/session/SessionProvider'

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
  password: string
  confirmPassword: string
  acceptsLegalAid: boolean
  cardId: File | null
  cardPro: File | null
  acceptTerms: boolean
}

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  plans: Product[]
}

const STEPS = ['Compte', 'Plan'] as const

/** Fields that must be valid before leaving the "Compte" step. */
const COMPTE_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'password',
  'confirmPassword',
  'speciality',
  'country',
  'city',
  'street',
  'phoneNumber',
  'acceptTerms',
]

const SignupForm = ({ plans, countries, cities, professions }: Props) => {
  const [etape, setEtape] = useState(0)
  const [loading, setLoading] = useState(false)
  const [errorAlert, setErrorAlert] = useState('')
  const router = useRouter()
  const { signIn } = useSession()

  const doSubmit = async (payload: Registration) => {
    setErrorAlert('')
    setLoading(true)
    try {
      const checkoutUrl = await api.register(payload)
      // The pro chose a password, so log them in either way: they own the
      // account from here, whether or not the plan is paid for yet.
      try {
        await signIn(payload.email, payload.password as string)
      } catch {
        // Account created but auto-login failed — the login page still works.
        if (!checkoutUrl) {
          await router.push('/login')
          return
        }
      }
      if (checkoutUrl) {
        // A priced plan (Access Plus): pay before landing in the space.
        window.location.href = checkoutUrl
        return
      }
      await router.push('/espace-pro')
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Une erreur s'est produite. Veuillez contacter Qanoune"
      setErrorAlert(msg)
      setLoading(false)
    }
  }

  const submit = async (values: FormValues) => {
    const chosen = plans.find((p) => p.id === values.productId)

    // Access Suits must arrive with both documents attached (verified plan).
    if (chosen?.slug === 'plan-suits' && (!values.cardId || !values.cardPro)) {
      setErrorAlert(
        "Pour Access Suits, la carte d'identité et la carte professionnelle sont requises.",
      )
      return
    }

    await doSubmit({
      email: values.email,
      firstName: values.firstName,
      lastName: values.lastName,
      speciality: values.speciality as Specialities,
      gender: values.gender,
      phoneNumber: values.phoneNumber,
      productId: values.productId,
      addresses: [
        {
          country: values.country as Countries,
          city: values.city,
          street: values.street,
        },
      ],
      password: values.password,
      acceptsLegalAid: values.acceptsLegalAid,
      cardId: values.cardId,
      cardPro: values.cardPro,
    })
  }

  const initialValues: FormValues = {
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
    password: '',
    confirmPassword: '',
    acceptsLegalAid: false,
    cardId: null,
    cardPro: null,
    acceptTerms: false,
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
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
        setTouched,
        validateForm,
      }) => {
        const goNext = async () => {
          const errs = await validateForm()
          const bad = COMPTE_FIELDS.filter((f) => (errs as never)[f])
          if (bad.length === 0) {
            setEtape(1)
          } else {
            setTouched({
              ...touched,
              ...Object.fromEntries(COMPTE_FIELDS.map((f) => [f, true])),
            } as never)
          }
        }

        const err = (f: keyof FormValues) =>
          errors[f] && touched[f] ? (
            <span className='ob_err'>{errors[f] as string}</span>
          ) : null

        return (
          <form onSubmit={handleSubmit} className='login-form'>
            <ol className='ob_steps'>
              {STEPS.map((label, i) => (
                <li
                  key={label}
                  className={`ob_step ${
                    i < etape ? 'is_done' : i === etape ? 'is_current' : ''
                  }`}
                >
                  <span className='ob_step_dot'>
                    {i < etape ? <LuCheck /> : i + 1}
                  </span>
                  <span className='ob_step_label'>{label}</span>
                </li>
              ))}
            </ol>

            <div className='ob_body'>
              {etape === 0 && (
                <div className='ob_grid'>
                  <div className='ob_field'>
                    <span className='ob_label'>Prénom</span>
                    <input
                      className='ob_input'
                      name='firstName'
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
                        className={values.gender === Gender.MALE ? 'is_on' : ''}
                        onClick={() => setFieldValue('gender', Gender.MALE)}
                      >
                        Homme
                      </button>
                      <button
                        type='button'
                        className={
                          values.gender === Gender.FEMALE ? 'is_on' : ''
                        }
                        onClick={() => setFieldValue('gender', Gender.FEMALE)}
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
                      onChangeEvent={handleChange}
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
                      preferredCountries={['dz', 'fr', 'tn', 'ma']}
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
                    <span className='ob_label'>Adresse du cabinet</span>
                    <input
                      className='ob_input'
                      name='street'
                      placeholder='Rue, quartier…'
                      value={values.street}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {err('street')}
                  </div>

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
                        <strong>aide juridictionnelle</strong>. Ce critère est
                        croisé avec vos compétences pour apparaître dans les
                        recherches dédiées.
                      </span>
                    </label>
                  </div>

                  <div className='ob_full'>
                    <label className='ob_check'>
                      <input
                        type='checkbox'
                        name='acceptTerms'
                        checked={values.acceptTerms}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <span>
                        J&apos;accepte les{' '}
                        <Link href='/conditions'>
                          <a>conditions d&apos;utilisation</a>
                        </Link>{' '}
                        et la charte professionnelle.
                      </span>
                    </label>
                    {err('acceptTerms')}
                  </div>
                </div>
              )}

              {etape === 1 && (
                <div>
                  <div className='ob_plans'>
                    {plans.map((p) => (
                      <button
                        key={p.id}
                        type='button'
                        className={`ob_plan ${
                          values.productId === p.id ? 'is_sel' : ''
                        }`}
                        onClick={() => setFieldValue('productId', p.id)}
                      >
                        <span className='ob_plan_name'>{p.displayName}</span>
                        <span className='ob_plan_price'>
                          {planPriceLabel(p, values.country)}
                        </span>
                        {p.subtitle ? (
                          <span className='ob_plan_note'>{p.subtitle}</span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                  {err('productId')}

                  {(() => {
                    const chosen = plans.find((p) => p.id === values.productId)
                    if (!chosen) return null
                    return (
                      <div className='ob_detail'>
                        <div className='ob_detail_head'>
                          <span className='n'>Plan {chosen.displayName}</span>
                          <span className='p'>
                            {planPriceLabel(chosen, values.country)}
                          </span>
                        </div>
                        {chosen.slug === 'plan-oustad' &&
                          (isDinarCountry(values.country) ? (
                            <p className='ob_intro_line'>
                              Paiement en dinars : 60 000 DA pour un an, réglé
                              en une fois. Il n&apos;y a pas de prélèvement
                              automatique — nous vous préviendrons par e-mail
                              avant l&apos;échéance pour que vous puissiez
                              renouveler.
                            </p>
                          ) : (
                            <p className='ob_intro_line'>
                              Abonnement mensuel de 35 € prélevé automatiquement
                              chaque mois. Résiliable à tout moment.
                            </p>
                          ))}
                        {chosen.slug === 'plan-marhaba' && (
                          <p className='ob_intro_line'>
                            Gratuit pendant 3 mois, puis passage à un plan
                            payant — ce n&apos;est pas un plan gratuit
                            permanent.
                          </p>
                        )}
                        {chosen.slug === 'plan-suits' && (
                          <div className='ob_docs'>
                            <p>
                              Access Suits est le plan « professionnel vérifié
                              ». Joignez vos pièces — votre profil apparaîtra
                              dans l&apos;annuaire une fois validé par notre
                              équipe.
                            </p>
                            <div className='ob_grid'>
                              <div className='ob_field'>
                                <span className='ob_label'>
                                  Carte d&apos;identité
                                </span>
                                <input
                                  className='ob_file'
                                  type='file'
                                  accept='image/*,application/pdf'
                                  onChange={(e) =>
                                    setFieldValue(
                                      'cardId',
                                      e.currentTarget.files?.[0] ?? null,
                                    )
                                  }
                                />
                              </div>
                              <div className='ob_field'>
                                <span className='ob_label'>
                                  Carte professionnelle
                                </span>
                                <input
                                  className='ob_file'
                                  type='file'
                                  accept='image/*,application/pdf'
                                  onChange={(e) =>
                                    setFieldValue(
                                      'cardPro',
                                      e.currentTarget.files?.[0] ?? null,
                                    )
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        )}
                        {chosen.slug === 'plan-oustad' && (
                          <div className='ob_docs is_optional'>
                            <p>
                              Vous pouvez joindre votre carte professionnelle —
                              facultatif, mais elle rassure les justiciables sur
                              votre qualité de professionnel.
                            </p>
                            <div className='ob_field'>
                              <span className='ob_label'>
                                Carte professionnelle{' '}
                                <small>(facultatif)</small>
                              </span>
                              <input
                                className='ob_file'
                                type='file'
                                accept='image/*,application/pdf'
                                onChange={(e) =>
                                  setFieldValue(
                                    'cardPro',
                                    e.currentTarget.files?.[0] ?? null,
                                  )
                                }
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>

            {errorAlert && <p className='ob_alert'>{errorAlert}</p>}

            <div className='ob_nav'>
              <button
                type='button'
                className='ob_btn is_ghost'
                disabled={etape === 0}
                onClick={() => setEtape(0)}
              >
                <LuArrowLeft /> Précédent
              </button>

              {etape === 0 ? (
                <button
                  type='button'
                  className='ob_btn is_primary'
                  onClick={goNext}
                >
                  Continuer <LuArrowRight />
                </button>
              ) : (
                <button
                  type='submit'
                  className='ob_btn is_cta'
                  disabled={loading || !values.productId}
                >
                  {loading ? <FaSpinner className='fa-spin' /> : <LuRocket />}
                  {loading ? 'Création…' : 'Créer mon espace'}
                </button>
              )}
            </div>
          </form>
        )
      }}
    </Formik>
  )
}

export default SignupForm
