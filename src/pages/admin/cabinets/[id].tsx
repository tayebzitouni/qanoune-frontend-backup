import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { LuCheck, LuFileText, LuPencil, LuX } from 'react-icons/lu'

import {
  AdminAccount,
  AdminAPI,
  accountContact,
  accountName,
} from '@/api/admin.api'
import { ProAccount } from '@/api/models/proAccount'
import { AccountSpace } from '@/api/space.api'
import {
  cabinetStatus,
  placeOf,
  planLabel,
} from '@/components/Admin/accountView'
import AdminFrame from '@/components/Admin/AdminFrame'
import CabinetEditor from '@/components/Admin/CabinetEditor'
import { statusLabel, statusTone } from '@/components/Admin/labels'
import useAsync from '@/components/Admin/useAsync'
import {
  Avatar,
  BackLink,
  ButtonLink,
  Badge,
  Button,
  Card,
  Hero,
  Notice,
  Skeletons,
} from '@/components/Lv/ui'
import { frenchDate, frenchDateTime, money } from '@/components/Space/format'

type Detail = AdminAccount & {
  skills?: { name: string; displayName?: string }[]
}

const DOCUMENTS = [
  { kind: 'identity', field: 'cardId', label: 'Pièce d’identité' },
  { kind: 'professional', field: 'cardPro', label: 'Carte professionnelle' },
] as const

const Row = ({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) => (
  <div className='grid grid-cols-[8rem_1fr] gap-2'>
    <dt className='text-muted-foreground'>{label}</dt>
    <dd className='text-primary-deep'>{children}</dd>
  </div>
)

const Page = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''

  const detail = useAsync(
    () => AdminAPI.get<Detail>(`accounts/${id}`),
    [id],
    !!id,
  )
  const history = useAsync(
    () => AdminAPI.get<AccountSpace>(`space/account/${id}`),
    [id],
    !!id,
  )

  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)

  const account = detail.data
  const name = account ? accountName(account) : 'Cabinet'

  const act = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true)
    setNotice(null)
    try {
      await action()
      setNotice({ tone: 'success', text: success })
      await Promise.all([detail.reload(), history.reload()])
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  const approve = () =>
    act(
      () => AdminAPI.post(`users/confirm/account/${id}`),
      'Cabinet approuvé : sa fiche est maintenant visible dans l’annuaire.',
    )

  const toggleActivation = (activate: boolean) => {
    const question = activate
      ? 'Réactiver ce compte ? Il repassera par la validation avant d’être publié.'
      : 'Suspendre ce compte ? La personne ne pourra plus se connecter et sa fiche sera retirée de l’annuaire.'
    if (!window.confirm(question)) return
    act(
      () =>
        AdminAPI.put(`accounts/${id}/activation`, { isActivated: activate }),
      activate ? 'Compte réactivé.' : 'Compte suspendu.',
    )
  }

  const viewDocument = async (kind: string) => {
    // Opened first, in the click, so the browser does not block it as a popup.
    const preview = window.open('', '_blank')
    try {
      const blob = await AdminAPI.blob(`accounts/${id}/document/${kind}`)
      const url = URL.createObjectURL(blob)
      if (preview) preview.location.href = url
      else window.open(url, '_blank', 'noopener,noreferrer')
      window.setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch (e) {
      if (preview) preview.close()
      setNotice({ tone: 'error', text: (e as Error).message })
    }
  }

  const rejectDocument = (kind: string) => {
    if (
      !window.confirm(
        'Refuser ce document et demander au professionnel de le téléverser à nouveau ?',
      )
    ) {
      return
    }
    act(
      () => AdminAPI.del(`accounts/${id}/document/${kind}`),
      'Document refusé : le cabinet est invité à le téléverser à nouveau.',
    )
  }

  const state = account ? cabinetStatus(account) : null
  const space = history.data

  return (
    <AdminFrame title={name}>
      <BackLink href='/admin/cabinets'>Cabinets</BackLink>

      {detail.error && <Notice tone='error'>{detail.error}</Notice>}
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      {!account ? (
        <Skeletons count={5} />
      ) : (
        <>
          <Hero
            title={name}
            subtitle={[
              account.profession,
              placeOf(account),
              `Offre ${planLabel(account)}`,
            ]
              .filter(Boolean)
              .join(' · ')}
            actions={
              <>
                <ButtonLink
                  variant='hero'
                  href={`/admin/documents?person=${id}`}
                >
                  Documents
                </ButtonLink>
                <Button variant='hero' onClick={() => setEditing(true)}>
                  <LuPencil /> Modifier le profil
                </Button>
                {!account.isConfirmed && account.isActivated && (
                  <Button variant='gold' disabled={busy} onClick={approve}>
                    <LuCheck /> Approuver et publier
                  </Button>
                )}
                {account.isActivated ? (
                  <Button
                    variant='hero'
                    disabled={busy}
                    onClick={() => toggleActivation(false)}
                  >
                    Suspendre
                  </Button>
                ) : (
                  <Button
                    variant='gold'
                    disabled={busy}
                    onClick={() => toggleActivation(true)}
                  >
                    Réactiver
                  </Button>
                )}
              </>
            }
          />

          {state?.key === 'pending' && (
            <Notice tone='warn'>
              Ce cabinet n’apparaît pas encore dans l’annuaire : il le sera dès
              que vous l’aurez approuvé.
            </Notice>
          )}

          <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[1fr_1.4fr]'>
            <Card title='Profil'>
              <div className='flex items-center gap-3'>
                <Avatar name={name} size='lg' />
                <div>
                  <p className='font-medium text-primary-deep'>{name}</p>
                  {state && <Badge tone={state.tone}>{state.label}</Badge>}
                </div>
              </div>
              <dl className='mt-4 space-y-2 text-sm'>
                <Row label='E-mail'>
                  {accountContact(account, 'email') ?? '—'}
                </Row>
                <Row label='Téléphone'>
                  {accountContact(account, 'phone_number') ?? '—'}
                </Row>
                <Row label='Annuaire'>
                  {account.isConfirmed && account.isActivated
                    ? 'Publié'
                    : 'Non publié'}
                </Row>
                <Row label='Membre depuis'>{frenchDate(account.createdAt)}</Row>
                <Row label='Compétences'>
                  {account.skills?.length
                    ? account.skills
                        .map((skill) => skill.displayName || skill.name)
                        .join(', ')
                    : '—'}
                </Row>
              </dl>
            </Card>

            <Card title='Documents'>
              <ul className='space-y-3'>
                {DOCUMENTS.map((document) => {
                  const present = !!account[document.field]
                  return (
                    <li
                      key={document.kind}
                      className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted/50 p-3'
                    >
                      <div className='flex min-w-0 items-center gap-3'>
                        <LuFileText className='size-5 shrink-0 text-primary' />
                        <div className='min-w-0'>
                          <p className='truncate text-sm font-medium text-primary-deep'>
                            {document.label}
                          </p>
                          <Badge tone={present ? 'success' : 'muted'}>
                            {present ? 'Fourni' : 'Non fourni'}
                          </Badge>
                        </div>
                      </div>
                      {present && (
                        <div className='flex gap-2'>
                          <Button
                            size='sm'
                            onClick={() => viewDocument(document.kind)}
                          >
                            Consulter
                          </Button>
                          <Button
                            variant='outline'
                            size='sm'
                            disabled={busy}
                            onClick={() => rejectDocument(document.kind)}
                          >
                            <LuX /> Refuser
                          </Button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Card>
          </div>

          <div className='mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2'>
            <Card title='Historique des rendez-vous'>
              {space ? (
                space.appointments.length ? (
                  <ul className='divide-y divide-border'>
                    {space.appointments.slice(0, 8).map((appointment) => (
                      <li
                        key={appointment.id}
                        className='flex items-center justify-between gap-3 py-3 text-sm'
                      >
                        <span className='min-w-0 truncate'>
                          {frenchDateTime(appointment.startAt)} ·{' '}
                          {appointment.counterpart}
                        </span>
                        <Badge tone={statusTone(appointment.status)}>
                          {statusLabel(appointment.status)}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className='text-sm text-muted-foreground'>
                    Aucun rendez-vous pour le moment.
                  </p>
                )
              ) : (
                <Skeletons count={2} />
              )}
            </Card>

            <Card title='Paiements'>
              {space ? (
                space.payments.length ? (
                  <ul className='divide-y divide-border'>
                    {space.payments.slice(0, 8).map((payment) => (
                      <li
                        key={payment.id}
                        className='flex items-center justify-between gap-3 py-3 text-sm'
                      >
                        <span className='min-w-0 truncate'>
                          {payment.orderReference} · {payment.label}
                        </span>
                        <span className='font-medium'>
                          {money(payment.amount, payment.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className='text-sm text-muted-foreground'>
                    Aucun paiement pour le moment.
                  </p>
                )
              ) : (
                <Skeletons count={2} />
              )}
            </Card>
          </div>
        </>
      )}

      {editing && account && (
        <CabinetEditor
          accountId={id}
          account={account as unknown as ProAccount}
          onClose={() => setEditing(false)}
          onSaved={async () => {
            setNotice({
              tone: 'success',
              text: 'Profil du cabinet mis à jour.',
            })
            await detail.reload()
          }}
        />
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
