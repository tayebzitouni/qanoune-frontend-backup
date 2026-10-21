import React from 'react'

import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { purchaseLabels } from '@/api/planPricing'

type Props = {
  plans: Product[]
  back: () => void
  next: () => void
  request: ProductRequest
}

const RecapStep = ({ plans, request, next, back }: Props) => {
  const { client, job, payment } = request
  const currentPlan = plans.find((plan) => job.productId === plan.id)
  const features = currentPlan.features.filter((x) => {
    return x.id === job.meta?.feature || (x.id in job.meta && job.meta[x.id])
  })
  const continueLabel = payment.amount > 0 ? 'Continuer' : 'Valider'
  // The dinar price belongs to the plan itself: an option priced on top of it in
  // euros has no dinar twin, so it shows only the euro figure.
  const labels = purchaseLabels({
    euro: payment.amount,
    dzd:
      currentPlan?.priceDzd && currentPlan.price === payment.amount
        ? currentPlan.priceDzd
        : null,
    country: client.country,
  })

  return (
    <>
      <div className='row'>
        <div className='col-lg-12'>
          <h4>Récap</h4>
          <p>Confirmez vos informations</p>
        </div>
        <div className='col-md-6'>
          <div>Nom:</div>
          <p>
            <strong>
              <em>{client.lastName}</em>
            </strong>
          </p>
        </div>
        <div className='col-md-6'>
          <div>Prénom:</div>
          <p>
            <strong>
              <em>{client.firstName}</em>
            </strong>
          </p>
        </div>
        <div className='col-md-6'>
          <div>E-mail:</div>
          <p>
            <strong>
              <em>{client.email}</em>
            </strong>
          </p>
        </div>
        <div className='col-md-6'>
          <div>Phone:</div>
          <p>
            <strong>
              <em>{client.phoneNumber}</em>
            </strong>
          </p>
        </div>
        <div className='col-md-12'>
          <div>Message:</div>
          <p>
            <strong>
              <em>{job.message}</em>
            </strong>
          </p>
        </div>
        <div className='col-md-12'>
          <div>Plan:</div>
          <p>
            <strong>
              <em>{currentPlan ? currentPlan.displayName : 'null'}</em>
            </strong>
          </p>
        </div>
        {features && (
          <div className='col-md-12'>
            <p>Options:</p>
            <div>
              <ul>
                {features.map((option) => (
                  <li key={option.id}>
                    <strong>
                      <em>{option.displayName}</em>
                    </strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className='col-md-12'>
          <div>Montant:</div>
          <h6>{labels.charged}</h6>
          {labels.other && (
            <p className='mb-0'>
              <small>
                {labels.otherName} : {labels.other}
              </small>
            </p>
          )}
        </div>
      </div>

      <div className='text-right'>
        <button onClick={() => back()} className='btn btn_default'>
          Retour
        </button>
        <button onClick={() => next()} className='btn_blue btn_three'>
          {continueLabel}
        </button>
      </div>
    </>
  )
}

export default RecapStep
