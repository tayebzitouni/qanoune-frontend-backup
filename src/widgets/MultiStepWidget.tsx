/* eslint-disable jsx-a11y/anchor-has-content */
import React from 'react'
import { useState } from 'react'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import { isComingSoonPlan } from '@/api/comingSoon'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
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
  const { session } = useSession()
  const { orientation } = useCatalogue()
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
    setStep((step) => to || step + 1)
  }

  const back = (to?: number) => {
    setStep((step) => to || step - 1)
  }

  if (
    step === 0 &&
    defaultProduct?.slug === 'e-orientation' &&
    session?.accountType.toUpperCase() === 'CLIENT'
  ) {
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
        <h4>Débloquer E-Orientation</h4>
        <p>
          Votre compte est reconnu. Le paiement active immédiatement les profils
          recommandés dans l’Annuaire.
        </p>
        <strong>{orientation.prix}</strong>
        <small className='d-block'>{orientation.prixLocal}</small>
        {purchaseError && (
          <div className='alert alert-warning'>{purchaseError}</div>
        )}
        <button
          type='button'
          className='btn_blue btn_three'
          onClick={purchase}
          disabled={purchasing}
        >
          {purchasing ? 'Préparation du paiement…' : 'Payer et débloquer'}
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
