/* eslint-disable jsx-a11y/anchor-has-content */
import Link from 'next/link'
import { useState } from 'react'

import api from '@/api'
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
}
const MultiStep = ({ plans, defaultPlan }: Props) => {
  const [step, setStep] = useState(0)
  const defaultProduct = plans.find(x => x.slug === defaultPlan)

  const [requestValues, setRequestValues] = useState<ProductRequest>({
    client: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
    },
    job: {
      productId: defaultProduct?.id || '',
      message: '',
      meta: {},
    },
    payment: {
      amount: 0,
    },
    acceptTerms: false,
  })

  const updateFormData = (values: Partial<ProductRequest>) => {
    setRequestValues({ ...requestValues, ...values })
  }

  const next = (to?:number) => {
    setStep((step) => to|| step + 1)
  }

  const back = (to?: number) => {
      setStep((step) => to || step - 1)
  }

  switch (step) {
    case 0:
      return (
        <ClientInfoStep
          plans={plans}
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
