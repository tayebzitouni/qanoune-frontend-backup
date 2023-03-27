import { useState, useEffect } from 'react'

import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'


type Props = {
  plans: Product[]
  back: () => void
  next: () => void
  request: ProductRequest
}

const RecapStep = ({ plans, request, next, back }: Props) => {
  const {client, job, payment} = request
  const currentPlan = plans.find((plan) => job.productSlug === plan.slug)
  const features = currentPlan.features.filter(
    (x) =>
      x.slug === job.meta?.feature || Object.keys(job.meta).includes(x.slug),
  )
  const continueLabel = payment.amount > 0 ? 'Continuer': 'Valider'


  return (
    <>
      <div className='row'>
        <div className='col-lg-12'>
          <h4>Récap</h4>
          <p>Confirmez vos informations</p>
        </div>
        <div className='col-md-6'>
          <p>Nom</p>
          <h6>{client.lastName} </h6>
        </div>
        <div className='col-md-6'>
          <p>Prénom</p>
          <h6> {client.firstName} </h6>
        </div>
        <div className='col-md-6'>
          <p>E-mail</p>
          <h6> {client.email} </h6>
        </div>
        <div className='col-md-6'>
          <p>Phone</p>
          <h6> {client.phoneNumber} </h6>
        </div>
        <div className='col-md-12'>
          <p>Message</p>
          <h6>{job.message}</h6>
        </div>
        <div className='col-md-12'>
          <p>Plan</p>
          <h6>{currentPlan ? currentPlan.displayName : 'null'}</h6>
        </div>
        {features && (
          <div className='col-md-12'>
            <p>Options</p>
            <h6>
              <ul>
                {features.map((option) => (
                  <li key={option.id}>{option.displayName}</li>
                ))}
              </ul>
            </h6>
          </div>
        )}

        <div className='col-md-12'>
          <p>Montant</p>
          <h6>{payment.amount} €</h6>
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
