/* eslint-disable jsx-a11y/anchor-has-content */
import { useState } from 'react'

import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'

import ClientInfoStep from './ClientInfoStep'
import CheckoutForm from './Payment'
import PlanInfoStep from './PlanInfoStep'
import RecapStep from './RecapStep'

type Props = {
  plans: Product[]
  defaultPlan: string
}
const MultiStep = ({ plans, defaultPlan }: Props) => {
  const [step, setStep] = useState(1)

  const [requestValues, setRequestValues] = useState<ProductRequest>({
    client: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
    },
    job: {
      productId: '',
      productSlug: defaultPlan || '',
      message: '',
      meta: {},
    },
    payment: {
      amount: 0,
    },
    acceptTerms: false,
  })

  const updateFormData = (values: Partial<ProductRequest>) => {
    console.log(values)
    setRequestValues({ ...requestValues, ...values })
    next()
  }

  const next = () => {
    setStep((step) => step + 1)
  }

  const back = () => {
    setStep((step) => (step - 1))
  }

  switch (step) {
    case 1:
      return (
        <ClientInfoStep
          plans={plans}
          initialValues={requestValues}
          updateRequest={updateFormData}
        />
      )
    case 2:
      // TODO: handle suits when we understand how it works
      return (
        <PlanInfoStep
          plans={plans}
          request={requestValues}
          back={back}
          updateRequest={updateFormData}
        />
      )

    case 3:
      return (
        <RecapStep
          plans={plans}
          request={requestValues}
          next={next}
          back={back}
        />
      )
    case 4:
      return (
        <CheckoutForm
          request={requestValues}
          back={back}
          updateRequest={updateFormData}
        />
      )
    default:
      // TODO: put success (or final error) here
      return (
        <div>
          <div>Votre demande d&apos;aide juridique est envoyée avec succès</div>
        </div>
      )
  }
}
export default MultiStep
