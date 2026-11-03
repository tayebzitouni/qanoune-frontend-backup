import React, { useCallback, useEffect, useState } from 'react'
import { LuRotateCcw } from 'react-icons/lu'

import {
  BANK_TYPE_LABELS,
  isSubscriptionPayment,
  minorMoney,
  OPEN_REFUND_STATUSES,
  REFUND_STATUS_TONES,
  REFUND_WINDOW_DAYS,
  refundDeadline,
  RefundAPI,
  RefundView,
} from '@/api/refund.api'
import { SpacePayment } from '@/api/space.api'
import { useConfirm } from '@/components/Admin/ConfirmDialog'
import Modal from '@/components/EspacePro/Modal'
import { Badge, Button, Fact, Notice } from '@/components/Lv/ui'
import RefundRequestModal from '@/components/Space/RefundRequestModal'

/** The signed-in person's own refund requests, by payment (newest first wins). */
export const useRefunds = () => {
  const [list, setList] = useState<RefundView[]>([])
  const [loaded, setLoaded] = useState(false)

  const reload = useCallback(async () => {
    try {
      setList(await RefundAPI.mine())
    } catch {
      setList([])
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const byPayment = new Map<string, RefundView>()
  ;[...list]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .forEach((request) => byPayment.set(request.paymentId, request))
  return { list, byPayment, reload, loaded }
}

const when = (iso: string | null): string =>
  iso
    ? new Date(iso).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—'

/**
 * What the payer can do about one payment: ask for a refund, follow the request,
 * complete it while it is open (bank details, documents), withdraw it before the
 * team looks at it, or read the decision.
 */
const RefundAction = ({
  payment,
  request,
  onChanged,
}: {
  payment: SpacePayment
  request: RefundView | undefined
  onChanged: () => void
}) => {
  const [form, setForm] = useState(false)
  const [detail, setDetail] = useState(false)
  const [message, setMessage] = useState('')
  const { ask, dialog } = useConfirm()

  const open = request ? OPEN_REFUND_STATUSES.includes(request.status) : false
  const deadline = refundDeadline(payment.paidAt)
  const tooLate = !deadline || Date.now() > deadline.getTime()
  // Asking is only for a subscription payment; a request already open or decided
  // (an older one, or one the cancellation flow opened) is still shown either way.
  const canRequest = isSubscriptionPayment(payment.planSubscriptionId)
  const asked = {
    id: payment.id,
    label: payment.label,
    amount: Math.round(payment.amount * 100),
    currency: payment.currency,
    gateway: payment.gateway,
  }

  const withdraw = () =>
    request &&
    ask({
      title: 'Retirer ma demande ?',
      message:
        'Votre demande de remboursement sera annulée. Vous pourrez en faire une nouvelle plus tard si besoin.',
      confirmLabel: 'Oui, retirer ma demande',
      tone: 'danger',
      run: async () => {
        await RefundAPI.cancel(request.id)
        setDetail(false)
        onChanged()
      },
    })

  return (
    <>
      {request ? (
        <Button
          size='sm'
          variant='outline'
          onClick={() => (open ? setForm(true) : setDetail(true))}
        >
          <Badge tone={REFUND_STATUS_TONES[request.status]}>
            Remboursement : {request.statusLabel.toLowerCase()}
          </Badge>
          {open ? 'Voir / compléter' : 'Détails'}
        </Button>
      ) : (
        payment.status === 'paid' &&
        canRequest &&
        (tooLate ? (
          <span
            className='max-w-[16rem] text-xs text-muted-foreground'
            title={`Un remboursement se demande dans les ${REFUND_WINDOW_DAYS} jours qui suivent le paiement.`}
          >
            Remboursement impossible : le délai de {REFUND_WINDOW_DAYS} jours
            après le paiement est dépassé.
          </span>
        ) : (
          <Button size='sm' variant='outline' onClick={() => setForm(true)}>
            <LuRotateCcw /> Demander un remboursement
          </Button>
        ))
      )}

      {form && (
        <RefundRequestModal
          payment={asked}
          deadline={deadline}
          existing={open ? request : null}
          onClose={() => setForm(false)}
          onSaved={() => {
            setForm(false)
            setMessage(
              'Votre demande est enregistrée : l’équipe Qanoune l’examine.',
            )
            onChanged()
          }}
        />
      )}

      {(detail || (message && !form)) && request && (
        <Modal
          title='Ma demande de remboursement'
          subtitle={`${payment.label} · ${minorMoney(request.amount, request.currency)}`}
          onClose={() => {
            setDetail(false)
            setMessage('')
          }}
          footer={
            request.status === 'pending' ? (
              <Button variant='danger' onClick={withdraw}>
                Retirer ma demande
              </Button>
            ) : undefined
          }
        >
          <div className='space-y-3 text-sm'>
            {message && <Notice tone='success'>{message}</Notice>}
            <div className='flex items-center gap-2'>
              <Badge tone={REFUND_STATUS_TONES[request.status]}>
                {request.statusLabel}
              </Badge>
              <span className='text-muted-foreground'>
                demandée le {when(request.createdAt)}
              </span>
            </div>
            <dl className='grid gap-3 sm:grid-cols-2'>
              <Fact label='Motif'>
                <span className='whitespace-pre-line'>{request.reason}</span>
              </Fact>
              {request.decisionNote && (
                <Fact label='Réponse de l’équipe'>
                  <span className='whitespace-pre-line'>
                    {request.decisionNote}
                  </span>
                </Fact>
              )}
              {request.refundedAt && (
                <Fact label='Remboursé le'>{when(request.refundedAt)}</Fact>
              )}
              {request.refundReference && (
                <Fact label='Référence du remboursement'>
                  {request.refundReference}
                </Fact>
              )}
              {request.bankNumber && (
                <Fact label='Compte'>
                  {BANK_TYPE_LABELS[request.bankType ?? ''] ?? request.bankType}{' '}
                  · {request.bankNumber}
                </Fact>
              )}
            </dl>
          </div>
        </Modal>
      )}
      {dialog}
    </>
  )
}

export default RefundAction
