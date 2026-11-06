import Link from 'next/link'
import React, { useState } from 'react'

import AccountAPI from '@/api/account.api'
import { Button, Card, Notice } from '@/components/Lv/ui'

import { PendingPayment } from './paymentGate'

/**
 * Shown instead of the cabinet space while the chosen offer is unpaid.
 *
 * The profile is completed after a successful payment, so until then this is
 * all there is: pay again (a refused payment can simply be retried), choose
 * another offer, or check whether the bank has confirmed since.
 */
const PaymentRequired = ({ pending }: { pending: PendingPayment }) => {
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')

  const pay = async () => {
    if (!pending.planId) return
    setWorking(true)
    setError('')
    try {
      window.location.assign(await AccountAPI.changePlan(pending.planId))
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Impossible de préparer le paiement sécurisé.',
      )
      setWorking(false)
    }
  }

  return (
    <Card title='Paiement requis'>
      <div className='space-y-4 text-sm'>
        <p>
          Votre offre <strong>{pending.planName}</strong> n’est pas encore
          activée : le paiement n’a pas été confirmé (il a pu être refusé,
          interrompu, ou être encore en cours de vérification par la banque).
        </p>
        <p className='text-muted-foreground'>
          Vous pourrez compléter le profil de votre cabinet dès que le paiement
          aura abouti.
        </p>
        {error && <Notice tone='error'>{error}</Notice>}
        <div className='flex flex-wrap gap-3'>
          {pending.planId && (
            <Button onClick={pay} disabled={working}>
              {working ? 'Préparation…' : 'Payer maintenant'}
            </Button>
          )}
          <Link href='/paiement?plan=plan-oustad'>
            <a className='inline-flex h-10 items-center rounded-md border border-border px-3 text-sm hover:bg-accent'>
              Reprendre le paiement
            </a>
          </Link>
          <Button variant='outline' onClick={() => window.location.reload()}>
            Vérifier mon paiement
          </Button>
          <Link href='/adhesion'>
            <a className='inline-flex h-10 items-center px-3 text-primary hover:underline'>
              Choisir une autre offre
            </a>
          </Link>
        </div>
      </div>
    </Card>
  )
}

export default PaymentRequired
