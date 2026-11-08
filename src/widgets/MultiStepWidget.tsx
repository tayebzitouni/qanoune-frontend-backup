/* eslint-disable jsx-a11y/anchor-has-content */
import React, { useEffect, useState } from 'react'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import { isComingSoonPlan } from '@/api/comingSoon'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { planPriceLabel } from '@/api/planPricing'
import SpaceAPI from '@/api/space.api'
import ClientInfoStep from '@/components/ServiceOfferForm/ClientInfoStep'
import CheckoutForm from '@/components/ServiceOfferForm/Payment'
import PlanInfoStep from '@/components/ServiceOfferForm/PlanInfoStep'
import RecapStep from '@/components/ServiceOfferForm/RecapStep'
import Result from '@/components/ServiceOfferForm/Result'
import { useSession } from '@/components/session/SessionProvider'

type Props = {
  plans: Product[]
  defaultPlan: string
  defaultMessage?: string
  defaultFeature?: string
  countries: FlatCountry[]
  cities: FlatCity[]
}
const MultiStep = ({
  plans,
  defaultPlan,
  defaultMessage = '',
  defaultFeature = '',
  countries,
  cities,
}: Props) => {
  const { session, loading: sessionLoading } = useSession()
  const signedInClient = session?.accountType?.toUpperCase() === 'CLIENT'
  // The country already saved on the account decides the currency. Null until
  // that read finishes, so the card never flashes both prices.
  const [billingCountry, setBillingCountry] = useState<string | null>(null)

  useEffect(() => {
    if (!signedInClient) return undefined
    let live = true
    SpaceAPI.mine()
      .then((space) => {
        if (live) setBillingCountry(space.account.country ?? '')
      })
      .catch(() => {
        if (live) setBillingCountry('')
      })
    return () => {
      live = false
    }
  }, [signedInClient])
  const [step, setStep] = useState(0)
  const [purchaseError, setPurchaseError] = useState('')
  const [purchasing, setPurchasing] = useState(false)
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

  if (step === 0 && signedInClient && defaultProduct && paysOnAccount) {
    const purchase = async () => {
      setPurchasing(true)
      setPurchaseError('')
      try {
        window.location.assign(await AccountAPI.changePlan(defaultProduct.id))
      } catch (cause) {
        setPurchaseError(
          cause instanceof Error
            ? cause.message
            : 'Impossible de préparer le paiement',
        )
        setPurchasing(false)
      }
    }
    return (
      <div className='hosted_checkout'>
        <h4>{defaultProduct.displayName}</h4>
        <p>
          Votre compte est reconnu. Vous passez directement au paiement, sans
          recréer de compte.
        </p>
        {billingCountry !== null && (
          <strong className='d-block mb-3'>
            {planPriceLabel(defaultProduct, billingCountry)}
          </strong>
        )}
        {purchaseError && (
          <div className='alert alert-warning'>{purchaseError}</div>
        )}
        <button
          type='button'
          className='btn_blue btn_three'
          onClick={purchase}
          disabled={purchasing}
        >
          {purchasing ? 'Préparation du paiement…' : 'Payer'}
        </button>
      </div>
    )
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
