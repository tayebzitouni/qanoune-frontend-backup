/* eslint-disable jsx-a11y/anchor-has-content */
import { useState } from 'react'

import ClientInfoStep from './ClientInfoStep'
import CheckoutForm from './Payment'
import PlanInfoStep from './PlanInfoStep'
import RecapStep from './RecapStep'
import { RequestData } from './validationSchema'

const MultiStep = ({ plans, defaultPlan }) => {
  const [step, setStep] = useState(1)

  const [requestValues, setRequestValues] = useState<RequestData>({
    planSlug: defaultPlan || '',
    planId: '', // Set this before the end
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    message: '',
    acceptTerms: false,
    meta: {},
    amount: 0,
  })

  const updateFormData = (values: Partial<RequestData>) => {
    console.log(values)
    const extra: Partial<RequestData> = {}

    if(values.planSlug) {
      extra.planId = plans.find(x => x.slug === values.planSlug).id
    }
    if(extra.planId) {
      extra.amount = plans.find(x => x.id === extra.planId).price
    }
    setRequestValues({ ...requestValues, ...values, ...extra })
    next()
  }

  const next = () => {
    setStep((step) => step + 1)
  }

  const back = () => {
    setStep((step) => step - 1)
  }

  switch (step) {
    case 1:
      return (
        <ClientInfoStep
          plans={plans}
          initialValues={requestValues}
          handleSubmit={updateFormData}
        />
      )
    case 2:
      // TODO: handle suits when we understand how it works
      return (
        <PlanInfoStep
          plans={plans}
          request={requestValues}
          back={back}
          handleSubmit={updateFormData}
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
          clientPlans={plans}
          values={requestValues}
          next={next}
          back={back}
        />
      )
    default:
      // TODO: put success (or final error) here
      return (<div>
         <div>Votre demande d&apos;aide juridique est envoyée avec succès</div>
      </div>)
  }
}
export default MultiStep
