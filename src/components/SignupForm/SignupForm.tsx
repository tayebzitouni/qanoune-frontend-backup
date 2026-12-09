import { Formik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuArrowLeft, LuArrowRight, LuCheck, LuRocket } from 'react-icons/lu'

import api from '@/api'
import Countries from '@/api/enums/country.enum'
import Gender from '@/api/enums/gender.enum'
import Specialities from '@/api/enums/specialities.enum'
import { Registration } from '@/api/models/auth'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import { Product } from '@/api/models/product'
import {
  groupThousands,
  isDinarCountry,
  planPriceLabel,
  termInWords,
} from '@/api/planPricing'
import PlanCard from '@/components/Adhesion/PlanCard'
import { PLAN_CONTENT, planName, sortPlans } from '@/components/Adhesion/plans'
import IndicatifPhone from '@/components/Phone/IndicatifPhone'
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
  acceptCgu: boolean
  acceptCgv: boolean
  acceptCharter: boolean
}

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  plans: Product[]
  /** A plan chosen on the adhesion page (`?plan=plan-oustad`), already selected. */
  initialPlanSlug?: string
}

/*
 * Plan first, then the account: the visitor decides what they are signing up for before
 * being asked for their details.
 */
/** The Access trial is free whatever its row says; a plan with no price is free. */
const isPaidProduct = (plan: Product): boolean =>
  plan.slug !== 'plan-marhaba' && Boolean(plan.price || plan.priceDzd)

const STEPS = ['Offre', 'Compte', 'Paiement'] as const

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
  'phoneNumber',
  'acceptCgu',
  'acceptCgv',
  'acceptCharter',
]

const isFranceCountry = (value: string, countries: FlatCountry[]): boolean => {
  if (
    value === Countries.FRANCE ||
    value.toLocaleLowerCase('fr') === 'france'
  ) {
    return true
  }
  return countries.some(
    (country) =>
      country.slug === value &&
      country.displayName.toLocaleLowerCase('fr') === 'france',
  )
}

const SignupForm = ({
  plans: catalogue,
  countries,
  cities,
  professions,
  initialPlanSlug,
}: Props) => {
  const plans = sortPlans(catalogue)
  const [openPlans, setOpenPlans] = useState<string[]>([])
  // Always starts on the offer, with the plan already selected when one was chosen
  // on the plans page: the offer is the first thing confirmed.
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

    // Suits must arrive with both documents attached (verified plan).
    if (chosen?.slug === 'plan-suits' && (!values.cardId || !values.cardPro)) {
      setErrorAlert(
        "Pour le plan Suits, la carte d'identité et la carte professionnelle sont requises.",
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
      // French legal aid is only available to lawyers practising in France.
      acceptsLegalAid:
        values.speciality === Specialities.AVOCAT &&
        isFranceCountry(values.country, countries) &&
        values.acceptsLegalAid,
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
    productId: plans.find((p) => p.slug === initialPlanSlug)?.id ?? '',
    password: '',
    confirmPassword: '',
    acceptsLegalAid: false,
    cardId: null,
    cardPro: null,
    acceptCgu: false,
    acceptCgv: false,
    acceptCharter: false,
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
            setEtape(2)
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
              {etape === 1 && (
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
                    <span className='ob_label'>Nom de famille</span>
                    <input
                      className='ob_input'
                      name='lastName'
                      autoComplete='family-name'
                      placeholder='Nom de famille'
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
                      placeholder='vous@cabinet.com'
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {err('email')}
                  </div>
                  <div className='ob_field'>
                    <span className='ob_label'>Téléphone</span>
                    <IndicatifPhone
                      id='phoneNumber'
                      name='phoneNumber'
                      inputClassName='ob_input'
                      selectClassName='ob_select'
                      value={values.phoneNumber}
                      onChange={(phone) => setFieldValue('phoneNumber', phone)}
                      onBlur={handleBlur}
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
                        if (!isFranceCountry(event.target.value, countries)) {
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
                    {err('street')}
                  </div>

                  {values.speciality === Specialities.AVOCAT &&
                    isFranceCountry(values.country, countries) && (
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

                  <div className='ob_full ob_consents'>
                    <label className='ob_check'>
                      <input
                        type='checkbox'
                        name='acceptCgu'
                        checked={values.acceptCgu}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <span>
                        J&apos;accepte les{' '}
                        <Link href='/cgu'>
                          <a target='_blank' rel='noopener noreferrer'>
                            Conditions générales d&apos;utilisation (CGU)
                          </a>
                        </Link>
                        .
                      </span>
                    </label>
                    {err('acceptCgu')}

                    <label className='ob_check'>
                      <input
                        type='checkbox'
                        name='acceptCgv'
                        checked={values.acceptCgv}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <span>
                        J&apos;accepte les{' '}
                        <Link href='/cgv'>
                          <a target='_blank' rel='noopener noreferrer'>
                            Conditions générales de vente (CGV)
                          </a>
                        </Link>
                        .
                      </span>
                    </label>
                    {err('acceptCgv')}

                    <label className='ob_check'>
                      <input
                        type='checkbox'
                        name='acceptCharter'
                        checked={values.acceptCharter}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <span>
                        J&apos;accepte la{' '}
                        <Link href='/charte-pro'>
                          <a target='_blank' rel='noopener noreferrer'>
                            Charte professionnelle
                          </a>
                        </Link>
                        .
                      </span>
                    </label>
                    {err('acceptCharter')}
                  </div>
                </div>
              )}

              {etape === 0 && (
                <div>
                  <p className='ob_step_intro'>
                    Choisissez votre offre : ce sont les mêmes que sur la page
                    des plans d’adhésion. Vous réglez ensuite, puis vous
                    complétez le profil de votre cabinet.
                  </p>
                  <div className='pl_grid is_registration'>
                    {plans.map((p) => (
                      <PlanCard
                        key={p.id}
                        plan={p}
                        selected={values.productId === p.id}
                        expanded={openPlans.includes(p.slug)}
                        onToggle={() =>
                          setOpenPlans((current) =>
                            current.includes(p.slug)
                              ? current.filter((entry) => entry !== p.slug)
                              : [...current, p.slug],
                          )
                        }
                        action={
                          <button
                            type='button'
                            className={`qa_btn is_full pl_cta ${
                              values.productId === p.id
                                ? 'is_outline'
                                : 'is_primary'
                            }`}
                            aria-pressed={values.productId === p.id}
                            onClick={() => setFieldValue('productId', p.id)}
                          >
                            {values.productId === p.id ? (
                              <>
                                <LuCheck /> Offre choisie
                              </>
                            ) : (
                              PLAN_CONTENT[p.slug]?.cta ?? 'Choisir cette offre'
                            )}
                          </button>
                        }
                      />
                    ))}
                  </div>
                  {err('productId')}

                  {(() => {
                    const chosen = plans.find((p) => p.id === values.productId)
                    if (!chosen) return null
                    return (
                      <div className='ob_detail'>
                        {chosen.slug === 'plan-oustad' && (
                          <>
                            {chosen.priceDzd ? (
                              <p className='ob_intro_line'>
                                <strong>Algérie</strong> — paiement en dinars :{' '}
                                {groupThousands(chosen.priceDzd)} DZD pour{' '}
                                {termInWords(
                                  chosen.termDaysDzd || chosen.termDays || 365,
                                )}
                                , réglé en une fois. Il n&apos;y a pas de
                                prélèvement automatique — nous vous préviendrons
                                par e-mail avant l&apos;échéance pour que vous
                                puissiez renouveler.
                              </p>
                            ) : null}
                            {chosen.price ? (
                              <p className='ob_intro_line'>
                                <strong>Autres pays</strong> — abonnement de{' '}
                                {chosen.price} €{' '}
                                {chosen.termDays === 30
                                  ? 'par mois'
                                  : 'pour ' +
                                    termInWords(chosen.termDays || 365)}
                                , prélevé automatiquement à chaque échéance.
                                Résiliable à tout moment.
                              </p>
                            ) : null}
                          </>
                        )}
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
                              Suits est le plan « professionnel vérifié ».
                              Joignez vos pièces — votre profil apparaîtra dans
                              l&apos;annuaire une fois validé par notre équipe.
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

              {etape === 2 &&
                (() => {
                  const chosen = plans.find((p) => p.id === values.productId)
                  if (!chosen) return null
                  const paid = isPaidProduct(chosen)
                  return (
                    <div className='ob_review'>
                      <h2>
                        {paid ? 'Paiement de votre offre' : 'Votre offre'}
                      </h2>
                      <p>
                        {values.firstName} {values.lastName} · {values.email}
                      </p>
                      <div className='ob_review_plan'>
                        <span>{planName(chosen.slug, chosen.displayName)}</span>
                        <strong>
                          {planPriceLabel(chosen, values.country)}
                        </strong>
                      </div>
                      <ol className='ob_review_journey'>
                        <li>
                          Offre choisie :{' '}
                          <strong>
                            {planName(chosen.slug, chosen.displayName)}
                          </strong>
                          .
                        </li>
                        {paid ? (
                          <>
                            <li>
                              Vous réglez{' '}
                              {planPriceLabel(chosen, values.country)} sur la
                              page de paiement sécurisée
                              {isDinarCountry(values.country)
                                ? ' (SATIM, en dinars, paiement unique)'
                                : ' (Mollie, en euros)'}
                              .
                            </li>
                            <li>
                              Nous vous indiquons aussitôt si le paiement a
                              abouti ou s’il a été refusé, et vous pouvez le
                              retenter.
                            </li>
                            <li>
                              Une fois le paiement réussi, vous complétez le
                              profil de votre cabinet.
                            </li>
                          </>
                        ) : (
                          <li>
                            Aucun paiement n’est demandé : vous complétez
                            ensuite le profil de votre cabinet.
                          </li>
                        )}
                        {chosen.slug === 'plan-suits' && (
                          <li>
                            Votre profil reste en attente de vérification par
                            l’équipe Qanoune avant sa publication dans
                            l’annuaire.
                          </li>
                        )}
                      </ol>
                    </div>
                  )
                })()}
            </div>

            {errorAlert && <p className='ob_alert'>{errorAlert}</p>}

            <div className='ob_nav'>
              <button
                type='button'
                className='ob_btn is_ghost'
                disabled={etape === 0}
                onClick={() => setEtape((current) => Math.max(current - 1, 0))}
              >
                <LuArrowLeft /> Précédent
              </button>

              {etape === 0 ? (
                <button
                  type='button'
                  className='ob_btn is_primary'
                  disabled={!values.productId}
                  onClick={() => setEtape(1)}
                >
                  Continuer <LuArrowRight />
                </button>
              ) : etape === 1 ? (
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
                  {loading
                    ? 'Création…'
                    : (() => {
                        const picked = plans.find(
                          (p) => p.id === values.productId,
                        )
                        const paid = picked ? isPaidProduct(picked) : false
                        return picked && paid
                          ? `Payer ${planPriceLabel(picked, values.country)}`
                          : 'Créer mon espace'
                      })()}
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
