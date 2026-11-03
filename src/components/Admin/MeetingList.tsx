import React, { useEffect, useState } from 'react'
import {
  LuCalendarClock,
  LuDownload,
  LuFileText,
  LuLock,
  LuVideo,
} from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import {
  Badge,
  Button,
  ButtonLink,
  INPUT,
  Notice,
  SidePanel,
  Skeletons,
} from '@/components/Lv/ui'
import { useSession } from '@/components/session/SessionProvider'
import MeetLinkLine from '@/components/Space/MeetLinkLine'

import {
  AgendaItem,
  dayKeyOf,
  dayLabel,
  isClosed,
  KIND_LABEL,
  labelOf,
  roleHandles,
  TeamMemberView,
  timeOf,
  toneOf,
} from './meetingsView'
import ReschedulePanel from './ReschedulePanel'

interface Report {
  report: string
  updatedAt: string | null
  updatedBy: string | null
}

/**
 * The internal compte rendu of one meeting.
 *
 * Only an administrator and the member the meeting is assigned to ever reach it;
 * it is never sent to the client or the cabinet. The panel says so, because the
 * person writing should not wonder.
 */
export const ReportPanel = ({
  item,
  onClose,
  onSaved,
}: {
  item: AgendaItem
  onClose: () => void
  onSaved: () => void
}) => {
  const [text, setText] = useState('')
  const [meta, setMeta] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let alive = true
    AdminAPI.get<Report>(`team/report/${item.kind}/${item.id}`)
      .then((report) => {
        if (!alive) return
        setMeta(report)
        setText(report.report)
      })
      .catch((e) => alive && setError((e as Error).message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [item.kind, item.id])

  const save = async () => {
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      const report = await AdminAPI.put<Report>(
        `team/report/${item.kind}/${item.id}`,
        { report: text },
      )
      setMeta(report)
      setSaved(true)
      onSaved()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SidePanel
      title='Compte rendu interne'
      subtitle={`${item.person.name} · ${timeOf(item.startAt)}`}
      onClose={onClose}
    >
      <p className='flex items-start gap-2 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground'>
        <LuLock className='mt-0.5 size-4 shrink-0 text-primary' />
        <span>
          Visible uniquement par les administrateurs et le membre assigné. Il
          n’est jamais montré au client ni au cabinet.
        </span>
      </p>
      {error && <Notice tone='error'>{error}</Notice>}
      {loading ? (
        <Skeletons count={3} />
      ) : (
        <>
          <label className='block'>
            <span className='mb-1 block text-sm font-medium'>
              Notes de la réunion
            </span>
            <textarea
              className={`${INPUT} min-h-[16rem] resize-y`}
              value={text}
              maxLength={20000}
              onChange={(event) => {
                setText(event.target.value)
                setSaved(false)
              }}
              placeholder='Points abordés, décisions, suites à donner…'
            />
          </label>
          <div className='flex flex-wrap items-center gap-3'>
            <Button disabled={saving} onClick={save}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
            {saved && (
              <span className='text-sm text-success'>
                Compte rendu enregistré.
              </span>
            )}
            {meta?.updatedAt && (
              <span className='text-xs text-muted-foreground'>
                Dernière modification
                {meta.updatedBy ? ` par ${meta.updatedBy}` : ''},{' '}
                {new Date(meta.updatedAt).toLocaleString('fr-FR')}
              </span>
            )}
          </div>
        </>
      )}
    </SidePanel>
  )
}

/**
 * A list of meetings, each with its time, type, person, assigned member, status,
 * Meet link and what was filled in at booking.
 *
 * An administrator also gets the reassignment menu and the Détails button of the
 * E-Consultation panel; a team member gets the meeting and its internal report
 * only. Reassigning is checked by the back end (role, active, no overlap) and its
 * refusal is shown as it is.
 */
const MeetingList = ({
  items,
  members,
  onOpenConsultation,
  onChanged,
  showDate = false,
}: {
  items: AgendaItem[]
  /** Show each meeting's day too (a result list spans many days). */
  showDate?: boolean
  /** Present for an administrator: the team, to reassign from. */
  members?: TeamMemberView[]
  onOpenConsultation?: (id: string) => void
  onChanged: () => void
}) => {
  const { session } = useSession()
  // "Moi": the administrator signed in, who owns the platform.
  const me = session?.accountType === 'ADMIN' ? session.accountId : null
  const [expanded, setExpanded] = useState<string | null>(null)
  const [reporting, setReporting] = useState<AgendaItem | null>(null)
  const [moving, setMoving] = useState<AgendaItem | null>(null)
  const [moved, setMoved] = useState('')
  const [working, setWorking] = useState('')
  const [error, setError] = useState('')

  const reassign = async (item: AgendaItem, memberAccountId: string) => {
    if (!memberAccountId || memberAccountId === item.assignedMemberId) return
    setWorking(item.id)
    setError('')
    try {
      await AdminAPI.put('team/assign', {
        kind: item.kind,
        id: item.id,
        memberAccountId,
      })
      onChanged()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setWorking('')
    }
  }

  return (
    <>
      {error && <Notice tone='error'>{error}</Notice>}
      {moved && <Notice tone='success'>{moved}</Notice>}
      <ul className='space-y-3'>
        {items.map((item) => {
          const key = `${item.kind}:${item.id}`
          const open = expanded === key
          const closed = isClosed(item)
          const eligible = (members ?? []).filter(
            (member) => member.isActive && roleHandles(member.role, item.kind),
          )
          return (
            <li
              key={key}
              className={`rounded-2xl border border-border bg-card p-4 shadow-card ${
                closed ? 'opacity-60' : ''
              }`}
            >
              <div className='flex flex-wrap items-start gap-x-4 gap-y-3'>
                <div className={showDate ? 'w-32 shrink-0' : 'w-24 shrink-0'}>
                  {showDate && (
                    <p className='text-xs font-medium capitalize text-primary-deep'>
                      {dayLabel(dayKeyOf(Date.parse(item.startAt)), true)}
                    </p>
                  )}
                  <p className='text-lg font-semibold tabular-nums'>
                    {timeOf(item.startAt)}
                  </p>
                  {item.endAt && (
                    <p className='text-xs text-muted-foreground'>
                      jusqu’à {timeOf(item.endAt)}
                    </p>
                  )}
                </div>

                <div className='min-w-0 flex-1'>
                  <div className='mb-1 flex flex-wrap items-center gap-2'>
                    <Badge tone={item.kind === 'suits' ? 'warn' : 'info'}>
                      {KIND_LABEL[item.kind]}
                    </Badge>
                    <Badge tone={toneOf(item)}>{labelOf(item)}</Badge>
                    {item.hasReport && (
                      <Badge tone='success'>Compte rendu</Badge>
                    )}
                  </div>
                  <p className='font-medium'>{item.person.name}</p>
                  <p className='text-sm text-muted-foreground'>
                    {item.title}
                    {item.person.subtitle ? ` · ${item.person.subtitle}` : ''}
                  </p>
                  <div className='mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                    <span>
                      Assigné à :{' '}
                      <span className='text-foreground'>
                        {item.assignedTo
                          ? `${item.assignedTo.name}${
                              item.assignedMemberId === me ? ' (moi)' : ''
                            }`
                          : 'non assigné'}
                      </span>
                    </span>
                    {members && !closed && (
                      <select
                        aria-label='Réattribuer ce rendez-vous'
                        className='h-8 rounded-full border border-input bg-background px-2 text-xs'
                        disabled={working === item.id}
                        value={item.assignedMemberId ?? ''}
                        onChange={(event) => reassign(item, event.target.value)}
                      >
                        <option value=''>Réattribuer…</option>
                        {me && !eligible.some((m) => m.accountId === me) && (
                          <option value={me}>Moi (propriétaire)</option>
                        )}
                        {eligible.map((member) => (
                          <option key={member.id} value={member.accountId}>
                            {member.accountId === me
                              ? `Moi (${member.name})`
                              : member.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <MeetLinkLine className='basis-full' link={item.meetLink} />

                <div className='flex flex-wrap items-center gap-1.5'>
                  {item.meetLink ? (
                    <ButtonLink href={item.meetLink} external size='sm'>
                      <LuVideo /> Rejoindre
                    </ButtonLink>
                  ) : (
                    <span className='text-xs text-muted-foreground'>
                      Lien Meet non disponible
                    </span>
                  )}
                  {(item.details.length > 0 || item.documents.length > 0) && (
                    <Button
                      size='sm'
                      variant='outline'
                      aria-expanded={open}
                      onClick={() => setExpanded(open ? null : key)}
                    >
                      {open ? 'Masquer' : 'Ce qu’il a renseigné'}
                    </Button>
                  )}
                  {members &&
                    !closed &&
                    (item.kind === 'suits' || item.status === 'confirmed') && (
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => setMoving(item)}
                      >
                        <LuCalendarClock /> Changer le créneau
                      </Button>
                    )}
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => setReporting(item)}
                  >
                    <LuFileText /> Compte rendu
                  </Button>
                  {members &&
                    (item.kind === 'econsultation' ? (
                      onOpenConsultation && (
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => onOpenConsultation(item.id)}
                        >
                          Détails
                        </Button>
                      )
                    ) : (
                      <ButtonLink href={item.link} size='sm' variant='outline'>
                        Ouvrir la demande
                      </ButtonLink>
                    ))}
                </div>
              </div>

              {open && (
                <div className='mt-4 space-y-3 border-t border-border pt-4 text-sm'>
                  {item.details.length > 0 && (
                    <dl className='grid gap-3 sm:grid-cols-2'>
                      {item.details.map((detail) => (
                        <div key={detail.label}>
                          <dt className='text-xs text-muted-foreground'>
                            {detail.label}
                          </dt>
                          <dd className='whitespace-pre-line'>
                            {detail.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div>
                    <p className='mb-1 text-xs text-muted-foreground'>
                      Documents
                    </p>
                    {item.documents.length ? (
                      <ul className='space-y-1.5'>
                        {item.documents.map((doc) => (
                          <li
                            key={doc.href}
                            className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2'
                          >
                            <span className='min-w-0 truncate'>
                              {doc.label}
                            </span>
                            <a
                              href={`/api/admin-proxy/${doc.href}`}
                              className='inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline'
                            >
                              <LuDownload className='size-3.5' /> Ouvrir
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className='text-muted-foreground'>
                        Aucun document joint.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {moving && (
        <ReschedulePanel
          kind={moving.kind}
          id={moving.id}
          consultationTypeId={moving.consultationTypeId}
          professionalId={moving.professionalAccountId}
          current={moving.startAt}
          who={moving.person.name}
          onClose={() => setMoving(null)}
          onDone={(message) => {
            setMoving(null)
            setMoved(message)
            onChanged()
          }}
        />
      )}
      {reporting && (
        <ReportPanel
          item={reporting}
          onClose={() => setReporting(null)}
          onSaved={onChanged}
        />
      )}
    </>
  )
}

export default MeetingList
