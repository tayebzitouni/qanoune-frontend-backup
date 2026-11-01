import React, { useState } from 'react'
import { LuFileUp, LuX } from 'react-icons/lu'

import {
  BANK_TYPE_LABELS,
  minorMoney,
  needsBankDetails,
  REFUND_WINDOW_DAYS,
  RefundAPI,
  RefundView,
} from '@/api/refund.api'
import Modal from '@/components/EspacePro/Modal'
import { Button, INPUT, Notice } from '@/components/Lv/ui'
import {
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_MB,
  rejectFiles,
  sizeLabel,
} from '@/components/Reservation/attachments'

export interface RefundablePayment {
  id: string
  label: string
  /** Minor units. */
  amount: number
  currency: string
  gateway: string
}

const BANK_HINTS: Record<string, string> = {
  ccp: '10 chiffres, suivis de la clé à 2 chiffres si vous l’avez (ex. 0012345678 45).',
  rip: '20 chiffres (relevé d’identité postal).',
  rib: '20 chiffres (relevé d’identité bancaire).',
}

/**
 * Ask for a payment back, or complete a request that is already open (the team
 * may be waiting for the bank details, or for a document).
 *
 * Mollie refunds go back to the card, so only a reason is needed. SATIM cannot
 * refund by itself: the team pays back by transfer, so the account to pay into is
 * asked for — and kept visible only to this person and the team.
 */
const RefundRequestModal = ({
  payment,
  existing,
  deadline,
  onClose,
  onSaved,
}: {
  payment: RefundablePayment
  /** The last day a refund can be asked for (14 days after paying). */
  deadline?: Date | null
  existing?: RefundView | null
  onClose: () => void
  onSaved: (view: RefundView) => void
}) => {
  const bank = needsBankDetails(payment.gateway, payment.currency)
  const [reason, setReason] = useState(
    existing && !existing.reason.startsWith('Annulation du rendez-vous')
      ? existing.reason
      : '',
  )
  const [holder, setHolder] = useState(existing?.bankHolderName ?? '')
  const [type, setType] = useState(existing?.bankType ?? 'ccp')
  const [number, setNumber] = useState(existing?.bankNumber ?? '')
  const [files, setFiles] = useState<File[]>([])
  const [kept, setKept] = useState(existing?.documents ?? [])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pick = (chosen: FileList | null) => {
    if (!chosen) return
    const next = [...files, ...Array.from(chosen)]
    const refusal =
      next.length + kept.length > MAX_ATTACHMENTS
        ? `Vous ne pouvez joindre que ${MAX_ATTACHMENTS} fichiers`
        : rejectFiles(next)
    if (refusal) {
      setError(refusal)
      return
    }
    setError('')
    setFiles(next)
  }

  const dropKept = async (documentId: string) => {
    if (!existing) return
    try {
      await RefundAPI.removeDocument(existing.id, documentId)
      setKept((current) => current.filter((doc) => doc.id !== documentId))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      const form = new FormData()
      form.append('reason', reason)
      if (bank) {
        form.append('bankHolderName', holder)
        form.append('bankType', type)
        form.append('bankNumber', number)
      }
      files.forEach((file) => form.append('files', file))
      let view: RefundView
      if (existing) {
        view = await RefundAPI.complete(existing.id, form)
      } else {
        form.append('paymentId', payment.id)
        view = await RefundAPI.create(form)
      }
      onSaved(view)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <Modal
      wide
      title={
        existing
          ? 'Compléter ma demande de remboursement'
          : 'Demander un remboursement'
      }
      subtitle={`${payment.label} · ${minorMoney(payment.amount, payment.currency)}`}
      onClose={busy ? () => undefined : onClose}
      footer={
        <>
          <Button variant='outline' disabled={busy} onClick={onClose}>
            Fermer
          </Button>
          <Button disabled={busy} onClick={submit}>
            {busy
              ? 'Envoi…'
              : existing
                ? 'Enregistrer ma demande'
                : 'Envoyer ma demande'}
          </Button>
        </>
      }
    >
      <div className='space-y-4 text-sm'>
        {error && <Notice tone='error'>{error}</Notice>}
        {deadline && !existing && (
          <Notice tone='warn'>
            Un remboursement se demande dans les {REFUND_WINDOW_DAYS} jours qui
            suivent le paiement : vous avez jusqu’au{' '}
            <strong>
              {deadline.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </strong>
            .
          </Notice>
        )}
        <Notice tone='info'>
          {bank
            ? 'Le paiement par carte CIB / Edahabia (SATIM) ne peut pas être remboursé automatiquement : l’équipe Qanoune vous rembourse par virement sur le compte indiqué ci-dessous, après examen de votre demande.'
            : 'Votre demande est examinée par l’équipe Qanoune. Si elle est acceptée, le remboursement est effectué sur la carte utilisée pour payer.'}
        </Notice>

        <label className='block'>
          <span className='mb-1 block font-medium'>
            Pourquoi demandez-vous ce remboursement ? *
          </span>
          <textarea
            rows={4}
            className={INPUT}
            maxLength={2000}
            placeholder='Expliquez la situation en quelques lignes.'
            value={reason}
            disabled={busy}
            onChange={(event) => setReason(event.target.value)}
          />
        </label>

        {bank && (
          <fieldset className='space-y-3 rounded-xl border border-border bg-card p-4'>
            <legend className='px-1 text-sm font-semibold text-primary-deep'>
              Compte à créditer
            </legend>
            <label className='block'>
              <span className='mb-1 block font-medium'>Nom du titulaire *</span>
              <input
                className={INPUT}
                maxLength={120}
                value={holder}
                disabled={busy}
                onChange={(event) => setHolder(event.target.value)}
              />
            </label>
            <div className='grid gap-3 sm:grid-cols-[12rem_1fr]'>
              <label className='block'>
                <span className='mb-1 block font-medium'>Type de compte *</span>
                <select
                  className={INPUT}
                  value={type}
                  disabled={busy}
                  onChange={(event) => setType(event.target.value)}
                >
                  {Object.entries(BANK_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className='block'>
                <span className='mb-1 block font-medium'>Numéro *</span>
                <input
                  className={INPUT}
                  inputMode='numeric'
                  maxLength={40}
                  value={number}
                  disabled={busy}
                  onChange={(event) => setNumber(event.target.value)}
                />
              </label>
            </div>
            <p className='text-xs text-muted-foreground'>
              {BANK_HINTS[type]} Ces informations ne sont visibles que par vous
              et par l’équipe Qanoune.
            </p>
          </fieldset>
        )}

        <div>
          <span className='mb-1 block font-medium'>
            Documents (facultatif){' '}
            <span className='font-normal text-muted-foreground'>
              — relevé d’identité, preuve de paiement, capture d’écran…
            </span>
          </span>
          {(kept.length > 0 || files.length > 0) && (
            <ul className='mb-2 space-y-1.5'>
              {kept.map((doc) => (
                <li
                  key={doc.id}
                  className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2'
                >
                  <a
                    href={RefundAPI.documentUrl(existing?.id ?? '', doc.id)}
                    className='min-w-0 truncate text-primary hover:underline'
                  >
                    {doc.originalName}
                  </a>
                  <button
                    type='button'
                    aria-label={`Retirer ${doc.originalName}`}
                    className='text-muted-foreground hover:text-destructive'
                    onClick={() => dropKept(doc.id)}
                  >
                    <LuX className='size-4' />
                  </button>
                </li>
              ))}
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2'
                >
                  <span className='min-w-0 truncate'>{file.name}</span>
                  <span className='flex shrink-0 items-center gap-3 text-xs text-muted-foreground'>
                    {sizeLabel(file.size)}
                    <button
                      type='button'
                      aria-label={`Retirer ${file.name}`}
                      className='hover:text-destructive'
                      onClick={() =>
                        setFiles((current) =>
                          current.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <LuX className='size-4' />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {files.length + kept.length < MAX_ATTACHMENTS && (
            <label className='flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/35 bg-primary/[0.03] p-4 text-muted-foreground hover:border-primary'>
              <LuFileUp className='size-4' />
              Ajouter un document (PDF, JPG, PNG — {MAX_ATTACHMENT_MB} Mo max)
              <input
                type='file'
                multiple
                className='sr-only'
                accept='application/pdf,image/jpeg,image/png'
                onChange={(event) => {
                  pick(event.target.files)
                  // eslint-disable-next-line no-param-reassign
                  event.target.value = ''
                }}
              />
            </label>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default RefundRequestModal
