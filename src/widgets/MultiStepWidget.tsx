/* eslint-disable jsx-a11y/anchor-has-content */
import React from 'react'
import { useState } from 'react'

import api from '@/api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import ClientInfoStep from '@/components/ServiceOfferForm/ClientInfoStep'
import CheckoutForm from '@/components/ServiceOfferForm/Payment'
import PlanInfoStep from '@/components/ServiceOfferForm/PlanInfoStep'
import RecapStep from '@/components/ServiceOfferForm/RecapStep'
import Result from '@/components/ServiceOfferForm/Result'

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
  const [step, setStep] = useState(0)
  const defaultProduct = plans.find((x) => x.slug === defaultPlan)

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
    acceptSales: false,
    acceptCharter: false,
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
