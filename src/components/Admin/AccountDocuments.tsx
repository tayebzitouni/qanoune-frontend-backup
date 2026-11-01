import React, { useState } from 'react'
import { LuCheck, LuDownload, LuFileText, LuX } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import { useConfirm } from '@/components/Admin/ConfirmDialog'
import useAsync from '@/components/Admin/useAsync'
import { Badge, Button, Notice, Skeletons, Tone } from '@/components/Lv/ui'

type Review = {
  kind: 'identity' | 'professional'
  label: string
  present: boolean
  status: 'pending' | 'validated' | 'refused'
  note: string | null
  reviewedAt: string | null
}

const STATUS: Record<Review['status'], { label: string; tone: Tone }> = {
  pending: { label: 'À vérifier', tone: 'warn' },
  validated: { label: 'Validé', tone: 'success' },
  refused: { label: 'Refusé', tone: 'danger' },
}

/**
 * The papers a cabinet or a Suits applicant sent, with the team's verdict on each:
 * open it, then validate it or refuse it with a reason. The person is told either
 * way, and sending a new file starts the check again.
 */
const AccountDocuments = ({
  accountId,
  onChanged,
}: {
  accountId: string
  onChanged?: () => void
}) => {
  const documents = useAsync(
    () => AdminAPI.get<Review[]>(`accounts/${accountId}/documents`),
    [accountId],
  )
  const { ask, dialog } = useConfirm()
  const [error, setError] = useState('')

  const view = async (kind: string) => {
    // Opened first, in the click, so the browser does not block it as a popup.
    const tab = window.open('', '_blank')
    try {
      const blob = await AdminAPI.blob(`accounts/${accountId}/document/${kind}`)
      const url = URL.createObjectURL(blob)
      if (tab) tab.location.href = url
      else window.open(url, '_blank', 'noopener,noreferrer')
      window.setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch (e) {
      tab?.close()
      setError((e as Error).message)
    }
  }

  const decide = (item: Review, decision: 'validated' | 'refused') =>
    ask({
      title:
        decision === 'validated'
          ? `Valider : ${item.label} ?`
          : `Refuser : ${item.label} ?`,
      tone: decision === 'validated' ? 'primary' : 'danger',
      confirmLabel: decision === 'validated' ? 'Oui, valider' : 'Oui, refuser',
      message:
        decision === 'validated'
          ? 'La personne est informée que ce document est validé.'
          : 'La personne est informée du refus, avec votre message, et invitée à envoyer un nouveau document.',
      inputs:
        decision === 'refused'
          ? [
              {
                key: 'note',
                label: 'Pourquoi ce document est refusé',
                multiline: true,
                required: true,
                placeholder: 'Ex. photo floue, document expiré, nom illisible…',
                hint: 'Ce message est lu par la personne.',
              },
            ]
          : [{ key: 'note', label: 'Note (facultative)', multiline: true }],
      run: async (values) => {
        await AdminAPI.put(
          `accounts/${accountId}/document/${item.kind}/review`,
          { decision, note: values.note },
        )
        await documents.reload()
        onChanged?.()
      },
    })

  if (documents.loading && !documents.data) return <Skeletons count={2} />

  return (
    <>
      {(documents.error || error) && (
        <Notice tone='error'>{documents.error || error}</Notice>
      )}
      <ul className='space-y-3'>
        {(documents.data ?? []).map((item) => (
          <li key={item.kind} className='rounded-xl bg-muted/50 p-3 text-sm'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <div className='flex min-w-0 items-center gap-3'>
                <LuFileText className='size-5 shrink-0 text-primary' />
                <div className='min-w-0'>
                  <p className='truncate font-medium text-primary-deep'>
                    {item.label}
                  </p>
                  {item.present ? (
                    <Badge tone={STATUS[item.status].tone}>
                      {STATUS[item.status].label}
                    </Badge>
                  ) : (
                    <Badge tone='muted'>Non fourni</Badge>
                  )}
                </div>
              </div>
              {item.present && (
                <div className='flex flex-wrap gap-2'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => view(item.kind)}
                  >
                    <LuDownload /> Consulter
                  </Button>
                  {item.status !== 'validated' && (
                    <Button size='sm' onClick={() => decide(item, 'validated')}>
                      <LuCheck /> Valider
                    </Button>
                  )}
                  {item.status !== 'refused' && (
                    <Button
                      size='sm'
                      variant='danger'
                      onClick={() => decide(item, 'refused')}
                    >
                      <LuX /> Refuser
                    </Button>
                  )}
                </div>
              )}
            </div>
            {item.status === 'refused' && item.note && (
              <p className='mt-2 text-xs text-muted-foreground'>
                Motif du refus : {item.note}
              </p>
            )}
          </li>
        ))}
      </ul>
      {dialog}
    </>
  )
}

export default AccountDocuments
