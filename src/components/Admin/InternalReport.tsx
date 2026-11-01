import React, { useEffect, useState } from 'react'

import { AdminAPI } from '@/api/admin.api'
import { Button, Notice, Skeletons } from '@/components/Lv/ui'

interface Report {
  report: string
  updatedAt: string | null
  updatedBy: string | null
}

/**
 * The internal compte rendu of a meeting, written where the meeting is looked at.
 * Only an administrator and the member the meeting is assigned to ever read it; it
 * is never sent to the client or the cabinet.
 */
const InternalReport = ({
  kind,
  id,
  onSaved,
}: {
  kind: 'econsultation' | 'suits'
  id: string
  onSaved?: () => void
}) => {
  const [text, setText] = useState('')
  const [saved, setSaved] = useState('')
  const [meta, setMeta] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    let alive = true
    setLoading(true)
    AdminAPI.get<Report>(`team/report/${kind}/${id}`)
      .then((report) => {
        if (!alive) return
        setMeta(report)
        setText(report.report)
        setSaved(report.report)
      })
      .catch((e) => alive && setError((e as Error).message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [kind, id])

  const save = async () => {
    setBusy(true)
    setError('')
    setDone(false)
    try {
      const report = await AdminAPI.put<Report>(`team/report/${kind}/${id}`, {
        report: text,
      })
      setMeta(report)
      setSaved(report.report)
      setDone(true)
      onSaved?.()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Skeletons count={2} />

  return (
    <div>
      <p className='mb-2 text-xs text-muted-foreground'>
        Visible uniquement par les administrateurs et le membre assigné. Jamais
        montré au client ni au cabinet.
      </p>
      {error && <Notice tone='error'>{error}</Notice>}
      <textarea
        rows={6}
        aria-label='Compte rendu interne'
        className='mt-1 w-full rounded-md bg-form-field p-3 text-sm'
        placeholder='Points abordés, décisions, suites à donner…'
        maxLength={20000}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setDone(false)
        }}
      />
      <div className='mt-2 flex flex-wrap items-center gap-3'>
        <Button size='sm' disabled={busy || text === saved} onClick={save}>
          {busy ? 'Enregistrement…' : 'Enregistrer le compte rendu'}
        </Button>
        {done && (
          <span className='text-xs text-success'>Compte rendu enregistré.</span>
        )}
        {meta?.updatedAt && (
          <span className='text-xs text-muted-foreground'>
            Dernière modification
            {meta.updatedBy ? ` par ${meta.updatedBy}` : ''},{' '}
            {new Date(meta.updatedAt).toLocaleString('fr-FR')}
          </span>
        )}
      </div>
    </div>
  )
}

export default InternalReport
