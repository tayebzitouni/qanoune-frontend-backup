import { useRouter } from 'next/router'
import React, { useState } from 'react'

import { AdminAPI, accountName } from '@/api/admin.api'
import { AccountSpace } from '@/api/space.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { statusLabel, statusTone } from '@/components/Admin/labels'
import useAsync from '@/components/Admin/useAsync'
import {
  BackLink,
  ButtonLink,
  Badge,
  Button,
  Card,
  Hero,
  Notice,
  Progress,
  Skeletons,
} from '@/components/Lv/ui'
import { frenchDate, frenchDateTime, money } from '@/components/Space/format'

const Page = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''

  const {
    data: space,
    error,
    reload,
  } = useAsync(
    () => AdminAPI.get<AccountSpace>(`space/account/${id}`),
    [id],
    !!id,
  )

  const documents = useAsync(
    () =>
      AdminAPI.get<{
        list: {
          key: string
          fileName: string
          sourceLabel: string
          context: { label: string }
          href: string
        }[]
      }>('documents', { accountId: id, limit: 30 }),
    [id],
    !!id,
  )

  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)

  const account = space?.account
  const name = account ? accountName(account) : 'Client'

  const toggleActivation = async (activate: boolean) => {
    const question = activate
      ? 'Réactiver ce compte ?'
      : 'Suspendre ce compte ? La personne ne pourra plus se connecter.'
    if (!window.confirm(question)) return
    setBusy(true)
    setNotice(null)
    try {
      await AdminAPI.put(`accounts/${id}/activation`, { isActivated: activate })
      setNotice({
        tone: 'success',
        text: activate ? 'Compte réactivé.' : 'Compte suspendu.',
      })
      await reload()
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  const allowance = space?.allowance
  const percent =
    allowance && allowance.total
      ? (allowance.remaining / allowance.total) * 100
      : 0

  return (
    <AdminFrame title={name}>
      <BackLink href='/admin/clients'>Clients</BackLink>

      {error && <Notice tone='error'>{error}</Notice>}
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      {!space || !account ? (
        <Skeletons count={5} />
      ) : (
        <>
          <Hero
            title={name}
            subtitle={[
              account.email,
              account.country,
              `client depuis le ${frenchDate(account.memberSince)}`,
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

          <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3'>
            <Card title='Abonnement'>
              {space.subscription ? (
                <>
                  <p className='font-medium text-primary-deep'>
                    {space.subscription.planDisplayName}
                  </p>
                  <p className='text-sm text-muted-foreground'>
                    Échéance le {frenchDate(space.subscription.expireAt)}
                  </p>
                </>
              ) : (
                <p className='text-sm text-muted-foreground'>
                  Aucun abonnement actif.
                </p>
              )}
              {allowance && allowance.total > 0 && (
                <>
                  <p className='mt-4 text-sm'>
                    Consultations restantes :{' '}
                    <strong>
                      {allowance.remaining} / {allowance.total}
                    </strong>
                  </p>
                  <Progress
                    className='mt-2'
                    value={percent}
                    label='Consultations restantes'
                  />
                </>
              )}
              {space.orientationUnlocked && (
                <p className='mt-4'>
                  <Badge tone='info'>E-Orientation débloquée</Badge>
                </p>
              )}
            </Card>

            <Card title='Rendez-vous' className='lg:col-span-2'>
              {space.appointments.length ? (
                <ul className='divide-y divide-border'>
                  {space.appointments.slice(0, 8).map((appointment) => (
                    <li
                      key={appointment.id}
                      className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 text-sm'
                    >
                      <span className='min-w-0 truncate'>
                        {frenchDateTime(appointment.startAt)} ·{' '}
                        {appointment.counterpart}
                        {appointment.subject ? ` · ${appointment.subject}` : ''}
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
              )}
            </Card>
          </div>

          <Card
            title='Documents'
            className='mt-6'
            action={
              <ButtonLink
                size='sm'
                variant='outline'
                href={`/admin/documents?person=${id}`}
              >
                Tout voir
              </ButtonLink>
            }
          >
            {documents.data?.list.length ? (
              <ul className='space-y-1.5'>
                {documents.data.list.map((doc) => (
                  <li
                    key={doc.key}
                    className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2 text-sm'
                  >
                    <span className='min-w-0 truncate'>
                      <span className='font-medium'>{doc.fileName}</span>
                      <span className='text-muted-foreground'>
                        {' '}
                        · {doc.sourceLabel} · {doc.context.label}
                      </span>
                    </span>
                    <a
                      href={`/api/admin-proxy/${doc.href}`}
                      className='shrink-0 text-xs font-medium text-primary hover:underline'
                    >
                      Ouvrir
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Aucun document envoyé par ce client.
              </p>
            )}
          </Card>

          <Card title='Paiements' className='mt-6'>
            {space.payments.length ? (
              <ul className='divide-y divide-border'>
                {space.payments.slice(0, 10).map((payment) => (
                  <li
                    key={payment.id}
                    className='grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3 text-sm'
                  >
                    <span className='min-w-0 truncate'>
                      {payment.orderReference} · {payment.label}
                    </span>
                    <span className='font-medium'>
                      {money(payment.amount, payment.currency)}
                    </span>
                    <Badge tone={statusTone(payment.status)}>
                      {statusLabel(payment.status)}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Aucun paiement pour le moment.
              </p>
            )}
          </Card>
        </>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
