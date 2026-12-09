import {
  CardElement,
  Elements,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js'
import {
  loadStripe,
  StripeCardElementOptions,
  StripeElementsOptions,
} from '@stripe/stripe-js'
import React from 'react'
import { useState } from 'react'

import {
  CheckoutResponse,
  ProductRequest,
  PaymentResponse,
} from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { purchaseLabels } from '@/api/planPricing'

type Props = {
  /** The catalogue, to give the dinar price of the plan being bought. */
  plans?: Product[]
  back: () => void
  next: () => void
  request: ProductRequest
  updateRequest: (p: Partial<ProductRequest>) => void
  submitRequest: (
    request: ProductRequest,
  ) => Promise<CheckoutResponse | PaymentResponse | void>
}

const CARD_OPTIONS: StripeCardElementOptions = {
  iconStyle: 'solid',
  style: {
    base: {
      iconColor: '#1f00b8',
      color: '#333',
      fontWeight: 500,
      fontFamily: 'Roboto, Open Sans, Segoe UI, sans-serif',
      fontSize: '16px',
      fontSmoothing: 'antialiased',
      ':-webkit-autofill': {
        color: '#fce883',
      },
      '::placeholder': {
        color: '#0269eb',
      },
    },
    invalid: {
      iconColor: '#ff192d',
      color: '#ff192d',
    },
  },
}

const CardField = ({ onChange }) => (
  <div className='FormRow'>
    <CardElement
      options={CARD_OPTIONS}
      className='cardElement'
      onChange={onChange}
    />
  </div>
)

const SubmitButton = ({ processing, error, children, disabled }) => (
  <button
    className={`SubmitButton ${error ? 'SubmitButton--error' : ''}`}
    type='submit'
    disabled={processing || disabled}
  >
    {processing ? 'Processing...' : children}
  </button>
)

const ErrorMessage = ({ children }) => (
  <div className='ErrorMessage' role='alert'>
    <svg width='16' height='16' viewBox='0 0 17 17'>
      <path
        fill='#FFF'
        d='M8.5,17 C3.80557963,17 0,13.1944204 0,8.5 C0,3.80557963 3.80557963,0 8.5,0 C13.1944204,0 17,3.80557963 17,8.5 C17,13.1944204 13.1944204,17 8.5,17 Z'
      />
      <path
        fill='#6772e5'
        d='M8.5,7.29791847 L6.12604076,4.92395924 C5.79409512,4.59201359 5.25590488,4.59201359 4.92395924,4.92395924 C4.59201359,5.25590488 4.59201359,5.79409512 4.92395924,6.12604076 L7.29791847,8.5 L4.92395924,10.8739592 C4.59201359,11.2059049 4.59201359,11.7440951 4.92395924,12.0760408 C5.25590488,12.4079864 5.79409512,12.4079864 6.12604076,12.0760408 L8.5,9.70208153 L10.8739592,12.0760408 C11.2059049,12.4079864 11.7440951,12.4079864 12.0760408,12.0760408 C12.4079864,11.7440951 12.4079864,11.2059049 12.0760408,10.8739592 L9.70208153,8.5 L12.0760408,6.12604076 C12.4079864,5.79409512 12.4079864,5.25590488 12.0760408,4.92395924 C11.7440951,4.59201359 11.2059049,4.59201359 10.8739592,4.92395924 L8.5,7.29791847 L8.5,7.29791847 Z'
      />
    </svg>
    {children}
  </div>
)

const CheckoutForm = (props: Props) => {
  const { request, updateRequest, submitRequest, back, next } = props
  const values = { ...request }
  const { client } = values

  const stripe = useStripe()
  const elements = useElements()
  const [error, setError] = useState(null)
  const [cardComplete, setCardComplete] = useState<boolean>(false)
  const [processing, setProcessing] = useState<boolean>(false)
  const billingDetails = {
    email: client.email,
    phone: client.phoneNumber,
    name: `${client.firstName} ${client.lastName}`,
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!stripe || !elements) {
      // Stripe.js has not loaded yet. Make sure to disable
      // form submission until Stripe.js has loaded.
      return
    }

    if (error) {
      elements.getElement('card').focus()
      return
    }

    if (cardComplete) {
      setProcessing(true)
    }

    const payload = await stripe.createPaymentMethod({
      type: 'card',
      card: elements.getElement(CardElement),
      billing_details: billingDetails,
    })

    if (payload.error) {
      setError(payload.error)
    } else {
      values.payment.meta = {
        ...values.payment.meta,
        cardId: payload.paymentMethod.id,
      }
      const response = await submitRequest(values)

      if (response && 'checkoutUrl' in response) {
        window.location.assign(response.checkoutUrl)
        return
      }

      if (
        response &&
        'providerCode' in response &&
        response.providerCode === '12'
      ) {
        const { paymentIntent } = await stripe.handleCardAction(
          response.providerMeta.clientSecretKey,
        )

        if (paymentIntent) {
          values.payment.meta = {
            ...values.payment.meta,
            ...response.providerMeta,
            paymentIntentId: paymentIntent.id,
            with3Dsecure: true,
          }
          await submitRequest(values)
        }
      }
      updateRequest(values)
      next()
    }

    setProcessing(false)
  }

  return (
    <form className='Form' onSubmit={handleSubmit}>
      <fieldset className='FormGroup'>
        <CardField
          onChange={(e) => {
            setError(e.error)
            setCardComplete(e.complete)
          }}
        />
      </fieldset>
      {error && <ErrorMessage>{error.message}</ErrorMessage>}
      <SubmitButton processing={processing} error={error} disabled={!stripe}>
        Payer {values.payment.amount} €
      </SubmitButton>
      <button
        onClick={() => back()}
        className='btn btn_back_max_width btn_default'
      >
        Retour
      </button>
    </form>
  )
}

const HostedCheckout = ({ request, submitRequest, back, plans }: Props) => {
  const [processing, setProcessing] = useState(false)
  const [message, setMessage] = useState('')
  const isOrientation = request.job.meta?.purchaseKind === 'e-orientation'
  const plan = plans?.find((item) => item.id === request.job.productId)
  // Follows the country the buyer chose: dinars through SATIM for Algeria, euros
  // through Mollie elsewhere. Only that price is shown.
  const labels = purchaseLabels({
    euro: request.payment.amount,
    dzd:
      plan?.priceDzd && plan.price === request.payment.amount
        ? plan.priceDzd
        : isOrientation
          ? 2000
          : null,
    country: request.client.country,
  })

  const start = async () => {
    setProcessing(true)
    setMessage('')
    try {
      const response = await submitRequest(request)
      if (response && 'checkoutUrl' in response) {
        window.location.assign(response.checkoutUrl)
        return
      }
      setMessage(
        'Le paiement hébergé n’est pas disponible dans cette prévisualisation locale.',
      )
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Impossible de démarrer le paiement sécurisé.',
      )
    }
    setProcessing(false)
  }

  const railHint = labels.charged.includes('DZD')
    ? 'Paiement sécurisé en dinars (SATIM) : aucune donnée bancaire n’est saisie sur cette page.'
    : 'Paiement sécurisé via Mollie en euros : aucune donnée bancaire n’est saisie sur cette page.'

  return (
    <div className='hosted_checkout'>
      <h4>Paiement sécurisé</h4>
      <p>
        {isOrientation
          ? 'Vous allez régler votre accès E-Orientation.'
          : 'Vous allez régler l’abonnement choisi.'}{' '}
        {railHint} Vous serez redirigé vers la page de paiement ; votre espace
        client s’active dès confirmation.
      </p>
      {message && <div className='alert alert-warning'>{message}</div>}
      <button
        type='button'
        className='btn_blue btn_three'
        onClick={start}
        disabled={processing}
      >
        {processing ? 'Préparation du paiement…' : `Payer ${labels.charged}`}
      </button>
      {/* Must wrap back(): onClick={back} would pass the mouse event as the
          step index and jump to the success screen. */}
      <button type='button' onClick={() => back()} className='btn btn_default'>
        Retour
      </button>
    </div>
  )
}

const ELEMENTS_OPTIONS: StripeElementsOptions = {
  fonts: [
    {
      cssSrc: 'https://fonts.googleapis.com/css?family=Poppins',
    },
  ],
}

// Make sure to call `loadStripe` outside of a component’s render to avoid
// recreating the `Stripe` object on every render.
const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY
const stripePromise = stripeKey ? loadStripe(stripeKey) : Promise.resolve(null)

const Payment = (props: Props) => {
  const { back, next, updateRequest, submitRequest, request } = props

  // Free offers skip the card UI — jump once, not during every render.
  React.useEffect(() => {
    if (request.payment.amount <= 0) next()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request.payment.amount])

  if (request.client.password) {
    return <HostedCheckout {...props} />
  }

  return (
    <div className='AppWrapper'>
      <Elements stripe={stripePromise} options={ELEMENTS_OPTIONS}>
        <CheckoutForm
          request={request}
          back={back}
          next={next}
          updateRequest={updateRequest}
          submitRequest={submitRequest}
        />
      </Elements>
    </div>
  )
}

export default Payment
