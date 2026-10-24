import { Formik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuArrowLeft, LuCreditCard, LuLock } from 'react-icons/lu'
import * as Yup from 'yup'

import api from '@/api'
import { FlatCountry } from '@/api/models/common'
import { Product } from '@/api/models/product'
import SelectField from '@/components/SelectField'
import { useSession } from '@/components/session/SessionProvider'

import { checkoutView } from './checkoutTerms'

type Values = {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  country: string
  acceptTerms: boolean
}

const schema = Yup.object().shape({
  firstName: Yup.string().trim().required('Ce champ est requis'),
  lastName: Yup.string().trim().required('Ce champ est requis'),
  email: Yup.string().email('E-mail invalide').required('Ce champ est requis'),
  country: Yup.string().required('Ce champ est requis'),
  password: Yup.string()
    .required('Ce champ est requis')
    .min(8, 'Au moins 8 caractères')
    .matches(/[a-zA-Z]/, 'Au moins une lettre')
    .matches(/[0-9]/, 'Au moins un chiffre'),
  confirmPassword: Yup.string()
    .required('Ce champ est requis')
    .oneOf([Yup.ref('password')], 'Les mots de passe ne correspondent pas'),
  acceptTerms: Yup.bool().oneOf(
    [true],
    'Vous devez accepter les CGV, les CGU et la charte professionnelle pour continuer',
  ),
})

type Props = {
  plan: Product
  countries: FlatCountry[]
}

/**
 * The page where an offer is confirmed and paid, between choosing it and filling
 * the cabinet's profile.
 *
 * It asks only what the payment needs — who is paying, the e-mail and password
 * they will sign in with, and the country, which decides the currency and the
 * gateway — then sends them to the gateway. The profile (profession, city,
 * documents…) comes after the payment succeeds. What the page says about the
 * price is what the back end then charges: both read the plan.
 */
const ProCheckout = ({ plan, countries }: Props) => {
  const router = useRouter()
  const { signIn } = useSession()
  const [loading, setLoading] = useState(false)
  const [errorAlert, setErrorAlert] = useState('')

  const submit = async (values: Values) => {
    setErrorAlert('')
    setLoading(true)
    try {
      const checkoutUrl = await api.startRegistration({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        password: values.password,
        country: values.country,
        productId: plan.id,
      })
      // They chose a password, so they are signed in from here, paid or not:
      // the account is theirs, and a payment left unfinished is picked up again
      // from their space.
      try {
        await signIn(values.email.trim(), values.password)
      } catch {
        if (!checkoutUrl) {
          await router.push('/login')
          return
        }
      }
      if (checkoutUrl) {
        window.location.href = checkoutUrl
        return
      }
      await router.push('/inscription/profil')
    } catch (error) {
      setErrorAlert(
        error instanceof Error
          ? error.message
          : "Une erreur s'est produite. Veuillez contacter Qanoune",
      )
      setLoading(false)
    }
  }

  return (
    <Formik
      initialValues={{
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        country: '',
        acceptTerms: false,
      }}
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
      }) => {
        const view = checkoutView(plan, values.country)
        const err = (field: keyof Values) =>
          errors[field] && touched[field] ? (
            <span className='ob_err'>{errors[field] as string}</span>
          ) : null
        const exists = /existe déjà/i.test(errorAlert)

        return (
          <form onSubmit={handleSubmit} className='co_layout' noValidate>
            <div className='co_main ob_card'>
              <h2 className='co_h'>Vos informations</h2>
              <p className='co_hint'>
                Juste de quoi ouvrir votre compte et régler. Le profil de votre
                cabinet se complète juste après le paiement.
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
                  <span className='ob_label'>Pays d&apos;exercice</span>
                  <SelectField
                    name='country'
                    label='Pays'
                    inputCls='ob_select'
                    onChangeEvent={handleChange}
                    items={countries}
                    value={values.country}
                  />
                  {err('country')}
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
              </div>

              <h2 className='co_h co_h_terms'>
                {view.payable
                  ? 'Conditions de paiement'
                  : 'Conditions de l’offre'}
              </h2>
              <ul className='co_terms'>
                {view.terms.map((line) => (
                  <li key={line}>{line}</li>
                ))}
                {view.payable && !view.unavailable && (
                  <li className='co_secure'>
                    <LuLock aria-hidden='true' /> Paiement sécurisé : aucune
                    donnée bancaire n’est saisie sur cette page.
                  </li>
                )}
              </ul>

              <div className='ob_consents co_consent'>
                <label className='ob_check'>
                  <input
                    type='checkbox'
                    name='acceptTerms'
                    checked={values.acceptTerms}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <span>
                    J&apos;ai lu et j&apos;accepte les{' '}
                    <Link href='/cgv'>
                      <a target='_blank' rel='noopener noreferrer'>
                        CGV
                      </a>
                    </Link>
                    , les{' '}
                    <Link href='/cgu'>
                      <a target='_blank' rel='noopener noreferrer'>
                        CGU
                      </a>
                    </Link>{' '}
                    et la{' '}
                    <Link href='/charte-pro'>
                      <a target='_blank' rel='noopener noreferrer'>
                        charte professionnelle
                      </a>
                    </Link>
                    .
                  </span>
                </label>
                {err('acceptTerms')}
              </div>

              {errorAlert && (
                <p className='ob_alert' role='alert'>
                  {errorAlert}{' '}
                  {exists && (
                    <Link href='/espace-cabinet'>
                      <a>Connectez-vous pour reprendre votre inscription.</a>
                    </Link>
                  )}
                </p>
              )}

              <div className='ob_nav'>
                <Link href='/signup'>
                  <a className='ob_btn is_ghost'>
                    <LuArrowLeft /> Changer d’offre
                  </a>
                </Link>
                <button
                  type='submit'
                  className='ob_btn is_cta'
                  disabled={loading || view.unavailable}
                >
                  {loading ? (
                    <FaSpinner className='fa-spin' />
                  ) : (
                    <LuCreditCard />
                  )}
                  {loading ? 'Un instant…' : view.button}
                </button>
              </div>
            </div>

            <aside className='co_summary'>
              <h2 className='co_h'>Récapitulatif</h2>
              <dl className='co_dl'>
                <div>
                  <dt>Offre</dt>
                  <dd>{view.name}</dd>
                </div>
                <div>
                  <dt>Formule</dt>
                  <dd>{view.formula}</dd>
                </div>
                {view.payment && (
                  <div>
                    <dt>Paiement</dt>
                    <dd>{view.payment}</dd>
                  </div>
                )}
              </dl>
              <div className='co_total'>
                <span>{view.totalLabel}</span>
                <strong>
                  {view.payable
                    ? view.total ?? 'Indisponible'
                    : view.formula === '3 mois offerts'
                      ? '0 €'
                      : 'Sur étude'}
                </strong>
              </div>
              {view.payable && !values.country && (
                <p className='co_note'>
                  Choisissez votre pays d’exercice : il détermine la devise et
                  le mode de paiement.
                </p>
              )}
            </aside>
          </form>
        )
      }}
    </Formik>
  )
}

export default ProCheckout
