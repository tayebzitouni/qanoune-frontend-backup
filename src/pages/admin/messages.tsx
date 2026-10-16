import React, { useState } from 'react'
import { LuInbox } from 'react-icons/lu'

import { AdminAPI, AdminMessage, accountName, Listing } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  cx,
  EmptyState,
  Hero,
  Notice,
  Skeletons,
  Tone,
} from '@/components/Lv/ui'
import { frenchDateTime } from '@/components/Space/format'

type ServiceRequest = {
  id: string
  firstName: string
  lastName: string
  profession: string
  country: string
  email: string
  phone: string
  object: string
  message: string
  status: 'pending' | 'completed' | 'canceled'
  createdAt: string
}

const REQUEST_STATUS: Record<ServiceRequest['status'], [string, Tone]> = {
  pending: ['À traiter', 'warn'],
  completed: ['Traitée', 'success'],
  canceled: ['Classée', 'muted'],
}

type Tab = 'messages' | 'requests'

const Page = () => {
  const [tab, setTab] = useState<Tab>('requests')
  const [selected, setSelected] = useState('')
  const [working, setWorking] = useState(false)
  const [actionError, setActionError] = useState('')

  const messages = useAsync(
    () =>
      AdminAPI.get<Listing<AdminMessage>>('professional-messages/admin', {
        limit: 50,
        page: 0,
      }),
    [],
  )
  const requests = useAsync(
    () =>
      AdminAPI.get<Listing<ServiceRequest>>('serviceRequests', {
        limit: 50,
        page: 0,
      }),
    [],
  )

  const setStatus = async (request: ServiceRequest, status: string) => {
    setWorking(true)
    setActionError('')
    try {
      await AdminAPI.put(`serviceRequests/${request.id}`, {
        ...request,
        status,
      })
      await requests.reload()
    } catch (e) {
      setActionError((e as Error).message)
    } finally {
      setWorking(false)
    }
  }

  const pending =
    requests.data?.list.filter((item) => item.status === 'pending').length ?? 0
  const active = tab === 'messages' ? messages : requests
  const items =
    (tab === 'messages' ? messages.data?.list : requests.data?.list) ?? []
  const current = items.find((item) => item.id === selected) ?? items[0]

  const tabButton = (value: Tab, label: string, count: number) => (
    <button
      type='button'
      role='tab'
      aria-selected={tab === value}
      onClick={() => {
        setTab(value)
        setSelected('')
      }}
      className={cx(
        'rounded-full px-4 py-1.5 text-sm font-medium',
        tab === value
          ? 'bg-card text-primary-deep shadow-sm'
          : 'text-muted-foreground',
      )}
    >
      {label} <span className='text-xs'>{count}</span>
    </button>
  )

  return (
    <AdminFrame title='Messages'>
      <Hero
        title='Messages'
        subtitle={
          pending
            ? `${pending} demande(s) de contact à traiter.`
            : 'Demandes de contact et messages envoyés depuis l’annuaire.'
        }
      />

      <div
        role='tablist'
        className='mb-4 inline-flex gap-1 rounded-full bg-muted p-1'
      >
        {tabButton(
          'requests',
          'Demandes de contact',
          requests.data?.count ?? 0,
        )}
        {tabButton('messages', 'Messages annuaire', messages.data?.count ?? 0)}
      </div>

      {(active.error || actionError) && (
        <Notice tone='error'>{active.error || actionError}</Notice>
      )}

      {active.loading && !active.data ? (
        <Skeletons count={5} />
      ) : !items.length ? (
        <EmptyState icon={<LuInbox />} title='Aucun message'>
          {tab === 'requests'
            ? 'Les demandes envoyées depuis le formulaire de contact arrivent ici.'
            : 'Les messages écrits aux cabinets depuis l’annuaire arrivent ici.'}
        </EmptyState>
      ) : (
        <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[1fr_1.4fr]'>
          <ul className='space-y-2'>
            {items.map((item) => {
              const isRequest = tab === 'requests'
              const request = item as ServiceRequest
              const message = item as AdminMessage
              const who = isRequest
                ? `${request.firstName} ${request.lastName}`
                : `${message.senderFirstName} ${message.senderLastName}`
              return (
                <li key={item.id}>
                  <button
                    type='button'
                    onClick={() => setSelected(item.id)}
                    className={cx(
                      'w-full rounded-2xl border bg-card p-4 text-left shadow-card focus-visible:outline-2 focus-visible:outline-ring',
                      current?.id === item.id
                        ? 'border-primary'
                        : 'border-border',
                    )}
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <p className='truncate text-sm font-semibold text-primary-deep'>
                        {who}
                      </p>
                      {isRequest && request.status === 'pending' && (
                        <span
                          className='size-2 shrink-0 rounded-full bg-magenta'
                          aria-label='À traiter'
                        />
                      )}
                    </div>
                    <p className='truncate text-sm'>
                      {isRequest ? request.object : message.subject}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {isRequest
                        ? request.profession
                        : `à ${accountName(message.professionalAccount, 'un cabinet')}`}{' '}
                      · {frenchDateTime(item.createdAt)}
                    </p>
                  </button>
                </li>
              )
            })}
          </ul>

          {current && (
            <Card
              title={
                tab === 'requests'
                  ? (current as ServiceRequest).object
                  : (current as AdminMessage).subject
              }
              action={
                tab === 'requests' ? (
                  <Badge
                    tone={REQUEST_STATUS[(current as ServiceRequest).status][1]}
                  >
                    {REQUEST_STATUS[(current as ServiceRequest).status][0]}
                  </Badge>
                ) : undefined
              }
              className='h-fit'
            >
              {tab === 'requests' ? (
                <>
                  <p className='text-sm text-muted-foreground'>
                    {(current as ServiceRequest).firstName}{' '}
                    {(current as ServiceRequest).lastName} ·{' '}
                    {(current as ServiceRequest).email} ·{' '}
                    {(current as ServiceRequest).phone} ·{' '}
                    {(current as ServiceRequest).country}
                  </p>
                  <p className='mt-4 whitespace-pre-line text-sm leading-relaxed'>
                    {(current as ServiceRequest).message}
                  </p>
                  <div className='mt-6 flex flex-wrap gap-2'>
                    <ButtonLink
                      href={`mailto:${(current as ServiceRequest).email}`}
                    >
                      Répondre
                    </ButtonLink>
                    {(current as ServiceRequest).status !== 'completed' && (
                      <Button
                        variant='outline'
                        disabled={working}
                        onClick={() =>
                          setStatus(current as ServiceRequest, 'completed')
                        }
                      >
                        Marquer comme traitée
                      </Button>
                    )}
                    {(current as ServiceRequest).status === 'pending' && (
                      <Button
                        variant='ghost'
                        disabled={working}
                        onClick={() =>
                          setStatus(current as ServiceRequest, 'canceled')
                        }
                      >
                        Classer sans suite
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className='text-sm text-muted-foreground'>
                    {(current as AdminMessage).senderFirstName}{' '}
                    {(current as AdminMessage).senderLastName} ·{' '}
                    {(current as AdminMessage).senderEmail} →{' '}
                    {accountName(
                      (current as AdminMessage).professionalAccount,
                      'un cabinet',
                    )}
                  </p>
                  <p className='mt-4 whitespace-pre-line text-sm leading-relaxed'>
                    {(current as AdminMessage).body}
                  </p>
                  <p className='mt-4 text-xs text-muted-foreground'>
                    Référence {(current as AdminMessage).reference}
                  </p>
                </>
              )}
            </Card>
          )}
        </div>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
