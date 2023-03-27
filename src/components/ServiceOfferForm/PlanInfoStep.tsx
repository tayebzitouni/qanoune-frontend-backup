import { Product } from '@/api/models/product'

import SelectMultiFeature from './SelectMultiFeature'
import SelectSingleFeature from './SelectSingleFeature'
import { RequestData } from './validationSchema'

type Props = {
  plans: Product[]
  back: () => void
  request: RequestData
  handleSubmit: (p: Partial<RequestData>) => void
}
const PlanInfoStep = (props: Props) => {
  const { plans,  back, request, handleSubmit,  } = props

  const currentPlan = plans.find((plan) => plan.slug === request.planSlug)
  const useSingle = ['e-consultation', 'e-orientation'].includes(request.planSlug)

  return useSingle ? (
    <SelectSingleFeature
      plan={currentPlan}
      handleSubmit={handleSubmit}
      back={back}
      request={request}
    />
  ) : (
    <SelectMultiFeature
      plan={currentPlan}
      handleSubmit={handleSubmit}
      back={back}
      request={request}
      limit={currentPlan.slug === 'abonnement-particulier' && 10}
    />
  )
}

export default PlanInfoStep
