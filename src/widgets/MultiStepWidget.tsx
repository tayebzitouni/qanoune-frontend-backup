/* eslint-disable jsx-a11y/anchor-has-content */
import React, { useEffect, useState } from 'react'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import { isComingSoonPlan } from '@/api/comingSoon'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import client from '@/axios'
import EmailCodeForm from '@/components/Registration/EmailCodeForm'
import ClientInfoStep from '@/components/ServiceOfferForm/ClientInfoStep'
import CheckoutForm from '@/components/ServiceOfferForm/Payment'
import PlanInfoStep from '@/components/ServiceOfferForm/PlanInfoStep'
import RecapStep from '@/components/ServiceOfferForm/RecapStep'
import Result from '@/components/ServiceOfferForm/Result'
import {
  GOOGLE_SIGNIN_FALLBACK,
  useSession,
} from '@/components/session/SessionProvider'

type Props = {
  plans: Product[]
  defaultPlan: string
  defaultMessage?: string
  defaultFeature?: string
  countries: FlatCountry[]
  cities: FlatCity[]
}
const RESEND_SECONDS = 60

/**
 * "Confirmez votre e-mail": the six-digit code sent to the address just typed.
 * The recap and the payment only come after it is accepted.
 */
const VerifyEmailStep = ({
  email,
  onConfirmed,
}: {
  email: string
  onConfirmed: () => void
}) => {
  const [wait, setWait] = useState(RESEND_SECONDS)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (wait <= 0) return undefined
    const timer = window.setTimeout(() => setWait((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [wait])

  const resend = async () => {
    if (wait > 0) return
    setNote('')
    try {
      await AccountAPI.sendEmailConfirmation()
      setNote('Un nouveau code vient d’être envoyé.')
      setWait(RESEND_SECONDS)
    } catch (cause) {
      setNote(
        cause instanceof Error
          ? cause.message
          : 'Le message n’a pas pu être renvoyé.',
      )
    }
  }

  return (
    <div className='hosted_checkout'>
      <h4>Confirmez votre e-mail</h4>
      <p>
        Pour vérifier que cette adresse est bien la vôtre, nous venons d’envoyer
        un code à 6 chiffres à <strong>{email}</strong>. Saisissez-le pour
        passer à l’étape suivante.
      </p>
      <EmailCodeForm onConfirmed={onConfirmed} />
      {note && <p className='mt-2'>{note}</p>}
      <button
        type='button'
        className='btn btn_default mt-2'
        onClick={resend}
        disabled={wait > 0}
      >
        {wait > 0 ? `Renvoyer le code (${wait} s)` : 'Renvoyer le code'}
      </button>
    </div>
  )
}

/**
 * A signed-in client already has the account this form would create, so there is
 * nothing to ask but how to pay: the currency (euros through Mollie, dinars through
 * SATIM), with a recap, then the gateway's page.
 */
const DirectPurchase = ({ plan }: { plan: Product }) => {
  const [error, setError] = useState('')
  const [currency, setCurrency] = useState<'EUR' | 'DZD' | ''>('')
  const [busy, setBusy] = useState(false)

  const eur = `${plan.price.toLocaleString('fr-FR')} €`
  const dzd = plan.priceDzd
    ? `${plan.priceDzd.toLocaleString('fr-FR')} DZD`
    : null
  const price = currency === 'DZD' ? dzd : currency === 'EUR' ? eur : null

  const start = async () => {
    if (!currency) return
    setBusy(true)
    setError('')
    try {
      window.location.assign(
        await AccountAPI.changePlan(plan.id, undefined, currency),
      )
    } catch (cause) {
      setBusy(false)
      setError(
        cause instanceof Error
          ? cause.message
          : 'Impossible de préparer le paiement',
      )
    }
  }

  const option = (
    value: 'EUR' | 'DZD',
    title: string,
    detail: string,
    disabled = false,
  ) => (
    <label
      key={value}
      className={`resa_type${currency === value ? ' is_selected' : ''}${
        disabled ? ' is_disabled' : ''
      }`}
    >
      <input
        type='radio'
        name='pay-currency'
        value={value}
        checked={currency === value}
        disabled={disabled}
        onChange={() => setCurrency(value)}
      />
      <span className='resa_radio' aria-hidden='true' />
      <span className='resa_type_text'>
        <span className='resa_type_title'>{title}</span>
        <span className='resa_type_desc'>{detail}</span>
      </span>
    </label>
  )

  return (
    <div className='resa_card'>
      <p className='resa_label' id='pay-currency-label'>
        Devise de paiement
      </p>
      <p
        className='resa_paybox_note'
        style={{ marginTop: 4, marginBottom: 16 }}
      >
        Choisissez comment vous payez aujourd’hui.
      </p>
      <div
        className='resa_types'
        role='radiogroup'
        aria-labelledby='pay-currency-label'
      >
        {option(
          'EUR',
          `Euros — ${eur}`,
          'Carte bancaire internationale (Mollie)',
        )}
        {option(
          'DZD',
          `Dinars algériens${dzd ? ` — ${dzd}` : ''}`,
          dzd
            ? 'Carte CIB ou Edahabia (SATIM)'
            : 'Non disponible pour cette offre',
          !dzd,
        )}
      </div>

      <div className='resa_recap'>
        <p className='resa_recap_title'>Récapitulatif</p>
        <dl>
          <div className='resa_row'>
            <dt>Prestation</dt>
            <dd>{plan.displayName}</dd>
          </div>
          <div className='resa_row'>
            <dt>Durée</dt>
            <dd>
              {plan.termDays && plan.termDays >= 365
                ? 'Un an'
                : 'Selon l’offre'}
            </dd>
          </div>
        </dl>
        <hr className='resa_sep is_sm' />
        <div className='resa_total'>
          <span className='resa_total_label'>Total</span>
          <span className='resa_price'>{price ?? '—'}</span>
        </div>
      </div>

      {error && <p className='resa_error'>{error}</p>}

      <hr className='resa_sep' />
      <div className='resa_actions'>
        <span />
        <button
          type='button'
          className='qa_btn is_primary'
          onClick={start}
          disabled={!currency || busy}
        >
          {busy ? 'Ouverture du paiement…' : price ? `Payer ${price}` : 'Payer'}
        </button>
      </div>
    </div>
  )
}

const MultiStep = ({
  plans,
  defaultPlan,
  defaultMessage = '',
  defaultFeature = '',
  countries,
  cities,
}: Props) => {
  const {
    session,
    loading: sessionLoading,
    signIn,
    signInWithGoogle,
  } = useSession()
  // The account was created on the form and its address is being confirmed.
  const [accountReady, setAccountReady] = useState(false)
  const [awaitingCode, setAwaitingCode] = useState(false)
  const signedInClient = session?.accountType?.toUpperCase() === 'CLIENT'
  const [step, setStep] = useState(0)
  // A forfait that is not on sale yet is not preselected from the link.
  const defaultProduct = isComingSoonPlan(defaultPlan)
    ? undefined
    : plans.find((x) => x.slug === defaultPlan)

  const [requestValues, setRequestValues] = useState<ProductRequest>({
    client: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      country: '',
      city: '',
      password: '',
      confirmPassword: '',
    },
    job: {
      productId: defaultProduct?.id || '',
      message: defaultMessage,
      meta: defaultFeature ? { feature: defaultFeature } : {},
    },
    payment: {
      amount: 0,
    },
    acceptTerms: false,
    acceptPrivacy: false,
    acceptSales: false,
  })

  const updateFormData = (values: Partial<ProductRequest>) => {
    setRequestValues({ ...requestValues, ...values })
  }

  /** Opens the account and sends the code; a sentence when it did not work. */
  const registerClient = async (values: ProductRequest) => {
    const { client: who } = values
    try {
      await client.post('/registrations/client', {
        firstName: who.firstName.trim(),
        lastName: who.lastName.trim(),
        email: who.email.trim(),
        password: who.password,
        country: who.country,
        city: who.city,
        ...(who.phoneNumber ? { phoneNumber: who.phoneNumber } : {}),
        consent: true,
        // The account opens nothing until the subscription is paid.
        intendedPlan: plans.find((x) => x.id === values.job.productId)?.slug,
      })
    } catch (cause) {
      const data = (cause as { response?: { data?: unknown } })?.response?.data
      const raw =
        typeof data === 'string'
          ? data
          : (data as { message?: unknown })?.message
      const text = typeof raw === 'string' ? raw : ''
      return (
        text.replace(/^\{.*"fr":"([^"]+)".*\}$/, '$1') ||
        'Votre compte n’a pas pu être créé. Réessayez.'
      )
    }
    try {
      await signIn(who.email.trim(), who.password)
    } catch {
      return 'Votre compte est créé, mais la connexion a échoué. Connectez-vous avec votre e-mail et votre mot de passe.'
    }
    setAccountReady(true)
    setAwaitingCode(true)
    return null
  }

  /**
   * "Continuer avec Google" in the form: signs in (or opens the account, waiting for
   * the payment like the e-mail form does). The person is then a signed-in client
   * and goes straight to the payment.
   */
  const registerWithGoogle = async (
    credential: string,
    planSlug?: string,
  ): Promise<string | null> => {
    try {
      await signInWithGoogle(credential, planSlug, {
        rejectExisting: true,
      })
      return null
    } catch (cause) {
      return cause instanceof Error && cause.message
        ? cause.message
        : GOOGLE_SIGNIN_FALLBACK
    }
  }

  const next = (to?: number) => {
    // ?? not || : back(0) / next(0) must land on step 0, not be treated as absent.
    setStep((current) => (to !== undefined && to !== null ? to : current + 1))
  }

  const back = (to?: number) => {
    setStep((current) => (to !== undefined && to !== null ? to : current - 1))
  }

  // A signed-in client already has the account this form would create. The
  // identity fields stay for a visitor; the client goes straight to payment.
  const paysOnAccount =
    !!defaultProduct &&
    (defaultProduct.slug === 'e-orientation' ||
      defaultProduct.slug.startsWith('abonnement-'))

  if (step === 0 && sessionLoading && paysOnAccount) {
    return <p>Chargement de votre compte…</p>
  }

  if (awaitingCode) {
    return (
      <VerifyEmailStep
        email={requestValues.client.email.trim()}
        onConfirmed={() => setAwaitingCode(false)}
      />
    )
  }

  if (
    step === 0 &&
    !accountReady &&
    signedInClient &&
    defaultProduct &&
    paysOnAccount
  ) {
    return <DirectPurchase plan={defaultProduct} />
  }

  switch (step) {
    case 0:
      return (
        <ClientInfoStep
          plans={plans}
          countries={countries}
          cities={cities}
          initialValues={requestValues}
          next={next}
          updateRequest={updateFormData}
          // Arrived via ?plan=… : keep that offer, do not let them switch.
          lockedPlanId={defaultProduct?.id || null}
          accountReady={accountReady}
          onRegister={registerClient}
          onGoogle={registerWithGoogle}
        />
      )
    case 1:
      // TODO: handle suits when we understand how it works
      return (
        <PlanInfoStep
          plans={plans}
          request={requestValues}
          back={back}
          next={next}
          updateRequest={updateFormData}
        />
      )

    case 2:
      return (
        <RecapStep
          plans={plans}
          request={requestValues}
          next={next}
          back={back}
          submitRequest={api.submitRequest}
          payWithAccount={
            accountReady
              ? (productId) => AccountAPI.changePlan(productId)
              : undefined
          }
        />
      )
    case 3:
      return (
        <CheckoutForm
          plans={plans}
          request={requestValues}
          back={back}
          next={next}
          updateRequest={updateFormData}
          submitRequest={api.submitRequest}
        />
      )
    default:
      return (
        <Result
          request={requestValues}
          back={back}
          submitRequest={api.submitRequest}
        />
      )
  }
}
export default MultiStep
