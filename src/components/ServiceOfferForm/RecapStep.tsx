import { useState, useEffect } from 'react'

import { Product } from '@/api/models/product'

import { RequestData } from './validationSchema'

type Props = {
  plans: Product[]
  back: () => void
  next: () => void
  request: RequestData
}

const RecapStep = ({ plans, request, next, back }: Props) => {
  const currentPlan = plans.find((plan) => request.planSlug === plan.slug)
  const features = currentPlan.features.filter(
    (x) =>
      x.id === request.planId || Object.keys(request.meta).includes(x.slug),
  )
  const continueLabel = request.amount > 0 ? 'Continuer': 'Valider'


  return (
    <>
      <div className='row'>
        <div className='col-lg-12'>
          <h4>Récap</h4>
          <p>Confirmez vos informations</p>
        </div>
        <div className='col-md-6'>
          <p>Nom</p>
          <h6>{request.lastName} </h6>
        </div>
        <div className='col-md-6'>
          <p>Prénom</p>
          <h6> {request.firstName} </h6>
        </div>
        <div className='col-md-6'>
          <p>E-mail</p>
          <h6> {request.email} </h6>
        </div>
        <div className='col-md-6'>
          <p>Phone</p>
          <h6> {request.phoneNumber} </h6>
        </div>
        <div className='col-md-12'>
          <p>Message</p>
          <h6>{request.message}</h6>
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
                  <li key={option.id}>
                    {`${option.displayName} `}
                    {option.price > 0 ? option.price : ''}{' '}
                  </li>
                ))}
              </ul>
            </h6>
          </div>
        )}

        <div className='col-md-12'>
          <p>Montant</p>
          <h6>{request.amount} €</h6>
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
