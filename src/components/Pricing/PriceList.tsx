import { Plan } from '@/api/models/plan'

import PriceItem from './PriceItem'

type Props = {
  plans: Plan[]
}

const PriceList = ({ plans }: Props) => {
  return (
    <div className='row m-5'>
      {plans && plans.length
        ? plans.map((plan, index) => (
            <PriceItem
              key={`plan-${index}`}
              plan={plan}
              sClass={plan.live ? '' : 'blur'}
            />
          ))
        : null}
    </div>
  )
}
export default PriceList
