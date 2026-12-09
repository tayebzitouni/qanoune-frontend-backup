import React, { useState } from 'react'

import {
  CheckoutResponse,
  PaymentResponse,
  ProductRequest,
} from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { purchaseLabels } from '@/api/planPricing'

type Props = {
  plans: Product[]
  back: () => void
  next: () => void
  request: ProductRequest
  /**
   * The account exists and is signed in (the address was just confirmed): the
   * payment is prepared for it, instead of sending the form again.
   */
  payWithAccount?: (productId: string) => Promise<string>
  /** Opens the hosted payment (Mollie or SATIM, by country) for an account purchase. */
  submitRequest?: (
    request: ProductRequest,
  ) => Promise<CheckoutResponse | PaymentResponse | void>
}

const RecapStep = ({
  plans,
  request,
  next,
  back,
  submitRequest,
  payWithAccount,
}: Props) => {
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const { client, job, payment } = request
  const currentPlan = plans.find((plan) => job.productId === plan.id)
  const features = currentPlan.features.filter((x) => {
    return x.id === job.meta?.feature || (x.id in job.meta && job.meta[x.id])
  })
  // A purchase that creates (or uses) a Mon espace account pays on the gateway's
  // hosted page: "Payer" opens it directly — Mollie in euros, SATIM in dinars,
  // by the country chosen — with no page in between.
  const paysOnGateway =
    Boolean(client.password) && payment.amount > 0 && Boolean(submitRequest)
  const continueLabel = paysOnGateway
    ? 'Payer'
    : payment.amount > 0
      ? 'Continuer'
      : 'Valider'

  const pay = async () => {
    if (!paysOnGateway || !submitRequest) {
      next()
      return
    }
    setPaying(true)
    setPayError('')
    try {
      if (payWithAccount) {
        window.location.assign(await payWithAccount(job.productId))
        return
      }
      const response = await submitRequest(request)
      if (response && 'checkoutUrl' in response) {
        window.location.assign(response.checkoutUrl)
        return
      }
      setPayError('Impossible d’ouvrir le paiement sécurisé. Réessayez.')
    } catch (cause) {
      setPayError(
        cause instanceof Error
          ? cause.message
          : 'Impossible de démarrer le paiement sécurisé.',
      )
    }
    setPaying(false)
  }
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
        </div>
      </div>

      {payError && (
        <div className='alert alert-warning' role='alert'>
          {payError}
        </div>
      )}

      <div className='text-right'>
        <button
          onClick={() => back()}
          className='btn btn_default'
          disabled={paying}
        >
          Retour
        </button>
        <button onClick={pay} className='btn_blue btn_three' disabled={paying}>
          {paying ? 'Ouverture du paiement…' : continueLabel}
        </button>
      </div>
    </>
  )
}

export default RecapStep
