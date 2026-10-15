import React, { useRef, useState } from 'react'
import { LuCheckCircle, LuFileText, LuUpload } from 'react-icons/lu'

import SpaceAPI, { DocumentKind } from '@/api/space.api'

const MAX_BYTES = 10 * 1024 * 1024
const ACCEPT = 'application/pdf,image/jpeg,image/png'

type Props = {
  kind: DocumentKind
  label: string
  /** Whether the back end already holds this document. */
  present: boolean
  /** Called once the new document is stored, so the page can reload the account. */
  onUploaded: () => void | Promise<void>
}

/**
 * One verification document: its state, and a way to send or replace it.
 *
 * Sending a document puts the account back to "to be confirmed" — the team has
 * to look at the new file — so the slot says so before the cabinet clicks.
 */
const DocumentSlot = ({ kind, label, present, onUploaded }: Props) => {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const choose = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (file.size > MAX_BYTES) {
      setError('Le fichier dépasse 10 Mo.')
      return
    }
    if (!ACCEPT.split(',').includes(file.type)) {
      setError('Formats acceptés : PDF, JPEG ou PNG.')
      return
    }

    setBusy(true)
    setError('')
    setSent(false)
    try {
      await SpaceAPI.uploadDocument(kind, file)
      setSent(true)
      await onUploaded()
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Le document n’a pas pu être envoyé.',
      )
    }
    setBusy(false)
  }

  return (
    <div className='ep_doc'>
      <span className='ep_label'>{label}</span>
      <div className={`ep_doc_slot${present ? ' is_present' : ''}`}>
        <span className='ep_doc_state'>
          {present ? <LuCheckCircle /> : <LuFileText />}
          {present ? 'Document reçu' : 'Document manquant'}
        </span>
        <button
          type='button'
          className='ep_doc_upload'
          onClick={() => input.current?.click()}
          disabled={busy}
        >
          <LuUpload /> {busy ? 'Envoi…' : present ? 'Remplacer' : 'Téléverser'}
        </button>
        <input
          ref={input}
          type='file'
          accept={ACCEPT}
          hidden
          onChange={choose}
          aria-label={`Téléverser : ${label}`}
        />
      </div>
      {sent && !error && (
        <p className='ep_note'>
          Document envoyé. L’équipe Qanoune va le vérifier avant de confirmer
          votre profil.
        </p>
      )}
      {error && <p className='ep_note is_error'>{error}</p>}
    </div>
  )
}

export default DocumentSlot
