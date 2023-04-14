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

type Props = {
  plans: Product[]
  defaultPlan: string
}
const MultiStep = ({ plans, defaultPlan }: Props) => {
  const [step, setStep] = useState(0)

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
    setRequestValues({ ...requestValues, ...values })
    next()
  }

  const next = () => {
    setStep((step) => step + 1)
  }

  const back = () => {
    setStep((step) => step - 1)
  }

  switch (step) {
    case 0:
      return (
        <ClientInfoStep
          plans={plans}
          initialValues={requestValues}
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
        <div>
          <h4>Requête complête!</h4>
          <div>Votre demande a été envoyée avec succès. Merci de votre confiance.</div>
          <div>Veuillez consulter votre courriel.</div>
          <Link href='/'>
            <button className='btn_three btn_blue mt-5'>Accueil</button>
          </Link>
        </div>
      )
  }
}
export default MultiStep
