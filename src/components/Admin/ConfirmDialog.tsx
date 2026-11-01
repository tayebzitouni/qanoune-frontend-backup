import React, { useState } from 'react'

import Modal from '@/components/EspacePro/Modal'
import { Button, INPUT, Notice } from '@/components/Lv/ui'

export interface ConfirmInput {
  key: string
  label: string
  placeholder?: string
  /** The action cannot be confirmed while a required field is empty. */
  required?: boolean
  multiline?: boolean
  /** A choice among a few values instead of free text. */
  options?: { value: string; label: string }[]
  hint?: string
}

export interface ConfirmRequest {
  title: string
  /** What is about to happen, and what it changes. */
  message: React.ReactNode
  confirmLabel: string
  /** Destructive actions are drawn as such. */
  tone?: 'danger' | 'primary'
  /** Fields the action needs (a reason, a bank reference); the dialog keeps their values. */
  inputs?: ConfirmInput[]
  run: (values: Record<string, string>) => Promise<void> | void
}

/**
 * "Are you sure?" before an action that changes a meeting, a payment or a
 * person's request. The action runs only on the explicit button; an error stays
 * in the dialog so nothing typed is lost.
 */
const ConfirmDialog = ({
  request,
  onClose,
}: {
  request: ConfirmRequest
  onClose: () => void
}) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})

  const missing = (request.inputs ?? []).some(
    (input) => input.required && !(values[input.key] ?? '').trim(),
  )

  const confirm = async () => {
    setBusy(true)
    setError('')
    try {
      const defaults = Object.fromEntries(
        (request.inputs ?? [])
          .filter((input) => input.options)
          .map((input) => [input.key, input.options?.[0]?.value ?? '']),
      )
      await request.run(
        Object.fromEntries(
          Object.entries({ ...defaults, ...values }).map(([key, value]) => [
            key,
            value.trim(),
          ]),
        ),
      )
      onClose()
    } catch (e) {
      setError((e as Error).message || 'L’action n’a pas abouti.')
      setBusy(false)
    }
  }

  return (
    <Modal
      title={request.title}
      onClose={busy ? () => undefined : onClose}
      footer={
        <>
          <Button variant='outline' disabled={busy} onClick={onClose}>
            Retour
          </Button>
          <Button
            variant={request.tone === 'danger' ? 'danger' : 'primary'}
            disabled={busy || missing}
            onClick={confirm}
          >
            {busy ? 'Un instant…' : request.confirmLabel}
          </Button>
        </>
      }
    >
      <div className='space-y-3 text-sm'>
        {error && <Notice tone='error'>{error}</Notice>}
        <div className='text-muted-foreground'>{request.message}</div>
        {(request.inputs ?? []).map((input) => (
          <label key={input.key} className='block'>
            <span className='mb-1 block font-medium'>
              {input.label}
              {input.required ? ' *' : ''}
            </span>
            {input.options ? (
              <select
                className={INPUT}
                disabled={busy}
                value={values[input.key] ?? input.options[0]?.value ?? ''}
                onChange={(event) =>
                  setValues({ ...values, [input.key]: event.target.value })
                }
              >
                {input.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : input.multiline ? (
              <textarea
                rows={3}
                className={INPUT}
                placeholder={input.placeholder}
                disabled={busy}
                value={values[input.key] ?? ''}
                onChange={(event) =>
                  setValues({ ...values, [input.key]: event.target.value })
                }
              />
            ) : (
              <input
                className={INPUT}
                placeholder={input.placeholder}
                disabled={busy}
                value={values[input.key] ?? ''}
                onChange={(event) =>
                  setValues({ ...values, [input.key]: event.target.value })
                }
              />
            )}
            {input.hint && (
              <span className='mt-1 block text-xs text-muted-foreground'>
                {input.hint}
              </span>
            )}
          </label>
        ))}
      </div>
    </Modal>
  )
}

/** `ask(request)` opens the dialog; render `dialog` once in the page. */
export const useConfirm = () => {
  const [request, setRequest] = useState<ConfirmRequest | null>(null)
  const dialog = request ? (
    <ConfirmDialog request={request} onClose={() => setRequest(null)} />
  ) : null
  return { ask: setRequest, dialog }
}

export default ConfirmDialog
