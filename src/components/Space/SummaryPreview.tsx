import React from 'react'
import { LuFileText } from 'react-icons/lu'

/*
 * The compte rendu of a consultation, on the card of the consultation.
 *
 * It used to be only inside "Détails", so a client never found it. When the cabinet
 * has shared one it is shown here (the start of it, and a way to read all of it);
 * for a consultation that has taken place without one, the client is told it has
 * not been shared yet. Private notes are never part of this.
 */
export const summaryState = (input: {
  summary: string | null | undefined
  status: string
  side: 'client' | 'professional'
}): 'shared' | 'waiting' | 'none' => {
  if (input.summary?.trim()) return 'shared'
  if (input.side === 'client' && input.status === 'completed') return 'waiting'
  return 'none'
}

const SummaryPreview = ({
  summary,
  status,
  side,
  onOpen,
}: {
  summary: string | null | undefined
  status: string
  side: 'client' | 'professional'
  onOpen: () => void
}) => {
  const state = summaryState({ summary, status, side })
  if (state === 'none') return null
  if (state === 'waiting') {
    return (
      <p className='flex items-center gap-2 text-xs text-muted-foreground'>
        <LuFileText className='size-3.5' aria-hidden /> Compte rendu : votre
        cabinet ne l’a pas encore partagé.
      </p>
    )
  }
  return (
    <div className='rounded-xl bg-primary-soft p-3 text-sm'>
      <p className='flex items-center gap-2 font-medium text-primary-deep'>
        <LuFileText className='size-4' aria-hidden /> Compte rendu de la
        consultation
      </p>
      <p className='mt-1 line-clamp-3 whitespace-pre-line text-muted-foreground'>
        {summary}
      </p>
      <button
        type='button'
        onClick={onOpen}
        className='mt-2 text-xs font-medium text-primary underline'
      >
        Lire le compte rendu en entier
      </button>
    </div>
  )
}

export default SummaryPreview
