import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { LuInbox, LuMessagesSquare, LuUsers, LuX } from 'react-icons/lu'

import { AdminAPI, AdminMessage, accountName, Listing } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { pageCount, PAGE_SIZE } from '@/components/Admin/messagerie'
import useAsync from '@/components/Admin/useAsync'
import {
  Button,
  Card,
  cx,
  EmptyState,
  Hero,
  Notice,
  SearchField,
  Skeletons,
  StatCard,
} from '@/components/Lv/ui'
import { frenchDateTime } from '@/components/Space/format'

/*
 * Messagerie: every message written on the site between a client (or a visitor with
 * an account) and a cabinet, for the team to read — including the in-app replies.
 */
type Message = AdminMessage & {
  senderCountry?: string | null
  senderCity?: string | null
  senderPhone?: string | null
  senderAccountId?: string | null
}

const Page = () => {
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const [cabinet, setCabinet] = useState<{ id: string; name: string } | null>(
    null,
  )
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState('')

  // The search waits for a pause in typing, then starts again from the first page.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(typed.trim())
      setPage(0)
    }, 350)
    return () => clearTimeout(timer)
  }, [typed])

  const list = useAsync(
    () =>
      AdminAPI.get<Listing<Message>>('professional-messages/admin', {
        limit: PAGE_SIZE,
        page,
        ...(search ? { search } : {}),
        ...(cabinet ? { accountId: cabinet.id } : {}),
      }),
    [page, search, cabinet?.id],
  )

  const items = list.data?.list ?? []
  const total = list.data?.count ?? 0
  const pages = pageCount(total)
  const current = items.find((item) => item.id === selected) ?? items[0]

  return (
    <AdminFrame title='Messagerie'>
      <Hero
        title='Messagerie client ↔ cabinet'
        subtitle='Tous les échanges écrits sur le site entre clients et cabinets, y compris les réponses dans l’application.'
      />

      <div className='mb-6 grid gap-4 sm:grid-cols-2'>
        <StatCard
          icon={<LuMessagesSquare />}
          value={total}
          label={search || cabinet ? 'Messages trouvés' : 'Messages au total'}
          hint={
            cabinet
              ? `reçus par ${cabinet.name}`
              : search
                ? `pour « ${search} »`
                : undefined
          }
        />
        <StatCard
          icon={<LuUsers />}
          value={
            items.length
              ? new Set(items.map((m) => m.professionalAccount?.id)).size
              : 0
          }
          label='Cabinets sur cette page'
        />
      </div>

      <div className='mb-4 flex flex-wrap items-center gap-3'>
        <div className='min-w-[16rem] flex-1'>
          <SearchField
            value={typed}
            onChange={setTyped}
            placeholder='Rechercher un expéditeur, un cabinet, une référence, un e-mail…'
          />
        </div>
        {cabinet && (
          <Button
            size='sm'
            variant='outline'
            onClick={() => {
              setCabinet(null)
              setPage(0)
            }}
          >
            Cabinet : {cabinet.name} <LuX />
          </Button>
        )}
      </div>

      {list.error && <Notice tone='error'>{list.error}</Notice>}

      {list.loading && !list.data ? (
        <Skeletons count={6} />
      ) : !items.length ? (
        <EmptyState icon={<LuInbox />} title='Aucun message'>
          {search || cabinet
            ? 'Aucun message ne correspond à cette recherche.'
            : 'Les messages écrits aux cabinets depuis l’annuaire arrivent ici.'}
        </EmptyState>
      ) : (
        <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[1fr_1.4fr]'>
          <div>
            <ul className='space-y-2'>
              {items.map((item) => (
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
                    <p className='truncate text-sm font-semibold text-primary-deep'>
                      {item.senderFirstName} {item.senderLastName}{' '}
                      <span className='font-normal text-muted-foreground'>
                        → {accountName(item.professionalAccount, 'un cabinet')}
                      </span>
                    </p>
                    <p className='truncate text-sm'>{item.subject}</p>
                    <p className='line-clamp-2 text-xs text-muted-foreground'>
                      {item.body}
                    </p>
                    <p className='mt-1 text-xs text-muted-foreground'>
                      {frenchDateTime(item.createdAt)} · {item.reference}
                    </p>
                  </button>
                </li>
              ))}
            </ul>

            {pages > 1 && (
              <div className='mt-4 flex items-center justify-between gap-3 text-sm'>
                <Button
                  size='sm'
                  variant='outline'
                  disabled={page === 0 || list.loading}
                  onClick={() => {
                    setPage(page - 1)
                    setSelected('')
                  }}
                >
                  Précédent
                </Button>
                <span className='text-muted-foreground'>
                  Page {page + 1} sur {pages}
                </span>
                <Button
                  size='sm'
                  variant='outline'
                  disabled={page + 1 >= pages || list.loading}
                  onClick={() => {
                    setPage(page + 1)
                    setSelected('')
                  }}
                >
                  Suivant
                </Button>
              </div>
            )}
          </div>

          {current && (
            <Card title={current.subject} className='h-fit'>
              <dl className='grid gap-3 text-sm sm:grid-cols-2'>
                <div>
                  <dt className='text-xs text-muted-foreground'>De</dt>
                  <dd className='font-medium'>
                    {current.senderFirstName} {current.senderLastName}
                  </dd>
                  <dd className='break-all text-muted-foreground'>
                    {current.senderEmail}
                  </dd>
                  {current.senderPhone && (
                    <dd className='text-muted-foreground'>
                      {current.senderPhone}
                    </dd>
                  )}
                  {(current.senderCity || current.senderCountry) && (
                    <dd className='text-muted-foreground'>
                      {[current.senderCity, current.senderCountry]
                        .filter(Boolean)
                        .join(', ')}
                    </dd>
                  )}
                </div>
                <div>
                  <dt className='text-xs text-muted-foreground'>À</dt>
                  <dd className='font-medium'>
                    {accountName(current.professionalAccount, 'un cabinet')}
                  </dd>
                  {current.professionalAccount && (
                    <dd>
                      <button
                        type='button'
                        className='text-xs font-medium text-primary underline'
                        onClick={() => {
                          setCabinet({
                            id: (current.professionalAccount as { id: string })
                              .id,
                            name: accountName(current.professionalAccount),
                          })
                          setPage(0)
                          setSelected('')
                        }}
                      >
                        Voir tous ses messages
                      </button>
                    </dd>
                  )}
                </div>
              </dl>

              <p className='mt-4 whitespace-pre-line text-sm leading-relaxed'>
                {current.body}
              </p>

              <p className='mt-4 text-xs text-muted-foreground'>
                Référence {current.reference} ·{' '}
                {frenchDateTime(current.createdAt)}
              </p>

              {(current.replies?.length ?? 0) > 0 && (
                <div className='mt-4 space-y-2 rounded-xl border border-border bg-muted/30 p-3'>
                  <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                    Conversation ({current.replies!.length})
                  </p>
                  <ul className='space-y-2'>
                    {current.replies!.map((reply) => (
                      <li
                        key={reply.id}
                        className='rounded-lg bg-card px-3 py-2 text-sm shadow-card'
                      >
                        <p className='text-xs text-muted-foreground'>
                          {reply.authorName ||
                            (reply.authorRole === 'professional'
                              ? 'Cabinet'
                              : 'Client')}{' '}
                          · {frenchDateTime(reply.createdAt)}
                        </p>
                        <p className='mt-1 whitespace-pre-wrap break-words'>
                          {reply.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className='mt-4 flex flex-wrap gap-2'>
                {current.senderAccountId && (
                  <Link href={`/admin/clients/${current.senderAccountId}`}>
                    <a className='inline-flex h-9 items-center rounded-full border border-border px-4 text-sm font-medium text-primary-deep'>
                      Voir l’expéditeur
                    </a>
                  </Link>
                )}
                {current.professionalAccount && (
                  <Link
                    href={`/admin/cabinets/${current.professionalAccount.id}`}
                  >
                    <a className='inline-flex h-9 items-center rounded-full border border-border px-4 text-sm font-medium text-primary-deep'>
                      Voir le cabinet
                    </a>
                  </Link>
                )}
              </div>
            </Card>
          )}
        </div>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
