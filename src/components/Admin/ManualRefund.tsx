import React, { useEffect, useRef, useState } from 'react'
import { LuPaperclip, LuSearch, LuX } from 'react-icons/lu'

import {
  AdminAPI,
  AdminPayment,
  accountName,
  PaymentsLedger,
} from '@/api/admin.api'
import {
  BANK_TYPE_LABELS,
  minorMoney,
  needsBankDetails,
  RefundAPI,
  RefundView,
} from '@/api/refund.api'
import { gatewayName } from '@/components/Admin/labels'
import Modal from '@/components/EspacePro/Modal'
import { Badge, Button, INPUT, Notice } from '@/components/Lv/ui'

/*
 * The team opens a refund request itself, for a subscription payment someone told
 * them about outside the site (an e-mail, a call) — instead of waiting for the
 * self-service form. Only for a subscription payment, like that form: a
 * consultation already has "Marquer remboursé" on the booking.
 *
 * With `payment` given, the form opens directly on it (from a client's or a
 * cabinet's own page). Without one, a small search over every payment (the same
 * the read-only Paiements ledger uses) lets the team find it first.
 */

type Picked = Pick<
  AdminPayment,
  'id' | 'label' | 'amount' | 'currency' | 'gateway' | 'account'
>

const ManualRefund = ({
  payment,
  onClose,
  onSaved,
}: {
  /** Preselected (a client's or a cabinet's own payment list). */
  payment?: Picked
  onClose: () => void
  onSaved: (view: RefundView) => void
}) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<AdminPayment[]>([])
  const [searching, setSearching] = useState(false)
  const [chosen, setChosen] = useState<Picked | null>(payment ?? null)

  const [reason, setReason] = useState('')
  const [holder, setHolder] = useState('')
  const [bankType, setBankType] = useState('ccp')
  const [number, setNumber] = useState('')
  const [markRefunded, setMarkRefunded] = useState(false)
  const [reference, setReference] = useState('')
  const [note, setNote] = useState('')
  const [files, setFiles] = useState<File[]>([])
  // Set when the request was saved but its document could not be sent.
  const [created, setCreated] = useState<RefundView | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // The search waits for a pause in typing: every keystroke would otherwise ask
  // the server something it is about to ask again.
  useEffect(() => {
    if (chosen || query.trim().length < 2) {
      setResults([])
      return undefined
    }
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const ledger = await AdminAPI.get<PaymentsLedger>('space/payments', {
          status: 'paid',
          search: query.trim(),
          limit: 20,
        })
        // A subscription payment only: the ledger carries every kind.
        setResults(ledger.list.filter((row) => row.kind === 'subscription'))
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [query, chosen])

  const bank = chosen
    ? needsBankDetails(chosen.gateway, chosen.currency)
    : false

  const submit = async () => {
    if (created) {
      onSaved(created)
      return
    }
    if (!chosen) return
    setBusy(true)
    setError('')
    let view: RefundView | null = null
    try {
      view = await RefundAPI.admin.create({
        paymentId: chosen.id,
        reason,
        ...(bank
          ? { bankHolderName: holder, bankType, bankNumber: number }
          : {}),
        ...(markRefunded
          ? { markRefunded: true, refundReference: reference, note }
          : {}),
      })
      if (files.length) await RefundAPI.admin.addDocuments(view.id, files)
      onSaved(view)
    } catch (cause) {
      if (view) {
        setCreated(view)
        setError(
          `La demande est enregistrée, mais le document n’a pas pu être envoyé (${(cause as Error).message}). Vous pourrez l’ajouter depuis la demande.`,
        )
      } else {
        setError((cause as Error).message)
      }
      setBusy(false)
    }
  }

  return (
    <Modal
      wide
      title='Ajouter un remboursement'
      subtitle={
        chosen
          ? `${accountName(chosen.account, 'Sans nom')} · ${chosen.label} · ${minorMoney(
              Math.round(chosen.amount * 100),
              chosen.currency,
            )}`
          : 'Pour un paiement d’abonnement : cherchez-le d’abord.'
      }
      onClose={busy ? () => undefined : onClose}
      footer={
        <>
          <Button variant='outline' disabled={busy} onClick={onClose}>
            Fermer
          </Button>
          {chosen && (
            <Button
              disabled={busy || (!created && reason.trim().length < 10)}
              onClick={submit}
            >
              {busy
                ? 'Enregistrement…'
                : created
                  ? 'Continuer'
                  : markRefunded
                    ? 'Enregistrer, déjà remboursé'
                    : 'Ouvrir la demande'}
            </Button>
          )}
        </>
      }
    >
      <div className='space-y-4 text-sm'>
        {error && <Notice tone='error'>{error}</Notice>}

        {!chosen && (
          <>
            <label className='relative block'>
              <span className='sr-only'>Chercher un paiement</span>
              <LuSearch className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <input
                className={`${INPUT} pl-9`}
                placeholder='Nom du client ou du cabinet, référence de paiement…'
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoFocus
              />
            </label>
            {searching && (
              <p className='text-xs text-muted-foreground'>Recherche…</p>
            )}
            {!searching && query.trim().length >= 2 && !results.length && (
              <p className='text-xs text-muted-foreground'>
                Aucun paiement d’abonnement réglé ne correspond.
              </p>
            )}
            {results.length > 0 && (
              <ul className='max-h-64 space-y-1.5 overflow-y-auto'>
                {results.map((row) => (
                  <li key={row.id}>
                    <button
                      type='button'
                      className='flex w-full items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-left hover:bg-primary-soft'
                      onClick={() => setChosen(row)}
                    >
                      <span className='min-w-0'>
                        <span className='block truncate font-medium text-primary-deep'>
                          {accountName(row.account, 'Sans nom')}
                        </span>
                        <span className='block truncate text-xs text-muted-foreground'>
                          {row.label} · {gatewayName(row.gateway)} ·{' '}
                          {row.orderReference}
                        </span>
                      </span>
                      <span className='shrink-0 font-medium'>
                        {minorMoney(Math.round(row.amount * 100), row.currency)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {chosen && (
          <>
            {!payment && (
              <Button size='sm' variant='ghost' onClick={() => setChosen(null)}>
                ← Choisir un autre paiement
              </Button>
            )}

            <label className='block'>
              <span className='mb-1 block font-medium'>Motif *</span>
              <textarea
                rows={3}
                className={INPUT}
                maxLength={2000}
                placeholder='Ce que la personne a demandé, ou pourquoi l’équipe ouvre ce remboursement.'
                value={reason}
                disabled={busy}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>

            {bank && (
              <fieldset className='space-y-3 rounded-xl border border-border bg-card p-4'>
                <legend className='px-1 text-sm font-semibold text-primary-deep'>
                  Compte à créditer (facultatif ici)
                </legend>
                <label className='block'>
                  <span className='mb-1 block font-medium'>
                    Nom du titulaire
                  </span>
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
                    <span className='mb-1 block font-medium'>
                      Type de compte
                    </span>
                    <select
                      className={INPUT}
                      value={bankType}
                      disabled={busy}
                      onChange={(event) => setBankType(event.target.value)}
                    >
                      {Object.entries(BANK_TYPE_LABELS).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                  <label className='block'>
                    <span className='mb-1 block font-medium'>Numéro</span>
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
                  Laissez vide si vous ne les avez pas encore : vous pourrez les
                  saisir depuis la demande, une fois ouverte.
                </p>
              </fieldset>
            )}

            <fieldset className='space-y-3 rounded-xl border border-border bg-card p-4'>
              <legend className='px-1 text-sm font-semibold text-primary-deep'>
                Documents (reçu du virement, justificatif…)
              </legend>
              <input
                ref={fileInput}
                type='file'
                multiple
                accept='application/pdf,image/jpeg,image/png,image/webp'
                className='hidden'
                onChange={(event) => {
                  const picked = Array.from(event.target.files ?? [])
                  event.target.value = ''
                  setFiles((current) => [...current, ...picked].slice(0, 5))
                }}
              />
              {files.length > 0 && (
                <ul className='space-y-1.5'>
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${file.size}-${index}`}
                      className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2'
                    >
                      <span className='min-w-0 truncate'>{file.name}</span>
                      <button
                        type='button'
                        aria-label={`Retirer ${file.name}`}
                        disabled={busy}
                        className='shrink-0 text-muted-foreground hover:text-destructive'
                        onClick={() =>
                          setFiles((current) =>
                            current.filter((_, at) => at !== index),
                          )
                        }
                      >
                        <LuX className='size-4' />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <Button
                size='sm'
                variant='outline'
                disabled={busy || files.length >= 5}
                onClick={() => fileInput.current?.click()}
              >
                <LuPaperclip /> Ajouter un document
              </Button>
              <p className='text-xs text-muted-foreground'>
                PDF ou image, 5 fichiers au plus. Ils sont joints à la demande,
                que la personne retrouve dans ses paiements.
              </p>
            </fieldset>

            <label className='flex items-start gap-2 rounded-xl border border-border bg-card p-3'>
              <input
                type='checkbox'
                className='mt-0.5'
                checked={markRefunded}
                disabled={busy}
                onChange={(event) => setMarkRefunded(event.target.checked)}
              />
              <span>
                <span className='block font-medium'>
                  Déjà remboursé en dehors du site
                </span>
                <span className='block text-xs text-muted-foreground'>
                  L’argent est déjà rendu (virement fait, carte créditée) :
                  enregistrez-le directement plutôt que d’ouvrir une demande à
                  traiter.
                </span>
              </span>
            </label>

            {markRefunded && (
              <>
                {bank && (
                  <Badge tone='warn'>
                    SATIM : indiquez la référence du virement ci-dessous.
                  </Badge>
                )}
                <label className='block'>
                  <span className='mb-1 block font-medium'>
                    Référence du remboursement{bank ? ' *' : ''}
                  </span>
                  <input
                    className={INPUT}
                    value={reference}
                    disabled={busy}
                    onChange={(event) => setReference(event.target.value)}
                    placeholder='Numéro de virement, date, banque…'
                  />
                </label>
                <label className='block'>
                  <span className='mb-1 block font-medium'>
                    Note (facultative)
                  </span>
                  <input
                    className={INPUT}
                    value={note}
                    disabled={busy}
                    onChange={(event) => setNote(event.target.value)}
                  />
                </label>
              </>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}

export default ManualRefund
