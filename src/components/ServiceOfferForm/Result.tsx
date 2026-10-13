import Link from 'next/link'
import { useEffect, useState } from 'react'
import React from 'react'

import {
  CheckoutResponse,
  ProductRequest,
  PaymentResponse,
} from '@/api/models/payment'

type Props = {
  back: (step?: number) => void
  request: ProductRequest
  submitRequest: (
    request: ProductRequest,
  ) => Promise<CheckoutResponse | PaymentResponse | void>
}
const Result = (props: Props) => {
  const { submitRequest, request, back } = props
  const [success, setSucces] = useState<boolean>(false)
  const onLoad = async () => {
    if (request.payment.amount <= 0) {
      try {
        await submitRequest(request)
        setSucces(true)
      } catch (error) {
        console.log(error)
      }
    } else {
      setSucces(true)
    }
  }
  useEffect(() => {
    onLoad()
  }, [onLoad])

  return success ? (
    <div>
      <h4>Requête complête!</h4>
      <div>
        Votre demande a été envoyée avec succès. Merci de votre confiance.
      </div>
      <div>Veuillez consulter votre courriel.</div>
      <Link href='/'>
        <button className='btn_three btn_blue mt-5'>Accueil</button>
      </Link>
    </div>
  ) : (
    <div>
      <h4>Requête échouée!</h4>
      <div>Votre demande n&apos;a pas pu être traité.</div>
      <div>Veuillez contacter un administrateur.</div>
      <button onClick={() => back(0)} className='btn_three btn_blue mt-5'>
        Recommencer
      </button>
    </div>
  )
}

export default Result
