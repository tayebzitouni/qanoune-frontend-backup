import React, { useState } from 'react'
import { LuBadgeCheck } from 'react-icons/lu'

import {
  AdminAPI,
  AdminSubscription,
  accountName,
  Listing,
} from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { statusLabel, statusTone } from '@/components/Admin/labels'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  EmptyState,
  FilterBar,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  TableWrap,
  TBody,
  Td,
  THead,
} from '@/components/Lv/ui'
import { frenchDate, money } from '@/components/Space/format'

const PAGE_SIZE = 25

const Page = () => {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [working, setWorking] = useState('')
  const [actionError, setActionError] = useState('')

  const { data, loading, error, reload } = useAsync(
    () =>
      AdminAPI.get<Listing<AdminSubscription>>('planSubscriptions', {
        limit: PAGE_SIZE,
        page,
      }),
    [page],
  )

  const update = async (subscription: AdminSubscription, next: string) => {
    setWorking(subscription.id)
    setActionError('')
    try {
      await AdminAPI.put(`planSubscriptions/${subscription.id}`, {
        paymentMethod: subscription.paymentMethod,
        status: next,
        isRecurring: !!subscription.isRecurring,
      })
      await reload()
    } catch (e) {
      setActionError((e as Error).message)
    } finally {
      setWorking('')
    }
  }

  const rows = (data?.list ?? []).filter(
    (subscription) => !status || subscription.status === status,
  )
  const pages = Math.max(Math.ceil((data?.count ?? 0) / PAGE_SIZE), 1)

  return (
    <AdminFrame title='Abonnements'>
      <Hero
        title='Abonnements'
        subtitle='Les offres souscrites par les cabinets et les clients. Activer ou suspendre ici change immédiatement ce que la personne voit dans son espace.'
      />

      <FilterBar className='sm:max-w-xs'>
        <label>
          <span className='sr-only'>Statut</span>
          <select
            className={INPUT}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value=''>Tous les statuts</option>
            <option value='succeed'>Actifs</option>
            <option value='pending'>En attente</option>
            <option value='canceled'>Annulés</option>
            <option value='failed'>Échoués</option>
          </select>
        </label>
      </FilterBar>

      {(error || actionError) && (
        <Notice tone='error'>{error || actionError}</Notice>
      )}

      {loading && !data ? (
        <Skeletons count={6} />
      ) : rows.length ? (
        <>
          <TableWrap>
            <THead
              columns={[
                'Personne',
                'Offre',
                'Montant',
                'Période',
                'Statut',
                'Actions',
              ]}
            />
            <TBody>
              {rows.map((subscription) => (
                <tr key={subscription.id} className='hover:bg-muted/40'>
                  <Td className='font-medium text-primary-deep'>
                    {accountName(subscription.account, '—')}
                  </Td>
                  <Td>
                    {subscription.plan?.displayName ??
                      subscription.plan?.name ??
                      '—'}
                  </Td>
                  <Td className='whitespace-nowrap'>
                    {money(subscription.amount, subscription.currency)}
                  </Td>
                  <Td className='whitespace-nowrap'>
                    {frenchDate(subscription.startAt)} →{' '}
                    {frenchDate(subscription.expireAt)}
                  </Td>
                  <Td>
                    <Badge tone={statusTone(subscription.status)}>
                      {statusLabel(subscription.status)}
                    </Badge>
                  </Td>
                  <Td>
                    {subscription.status === 'succeed' ? (
                      <Button
                        size='sm'
                        variant='outline'
                        disabled={working === subscription.id}
                        onClick={() => update(subscription, 'canceled')}
                      >
                        Suspendre
                      </Button>
                    ) : (
                      <Button
                        size='sm'
                        disabled={working === subscription.id}
                        onClick={() => update(subscription, 'succeed')}
                      >
                        Activer
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </TBody>
          </TableWrap>

          {pages > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
              <span>
                Page {page + 1} sur {pages} · {data?.count} abonnements
              </span>
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  Précédent
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={<LuBadgeCheck />} title='Aucun abonnement'>
          Les souscriptions apparaîtront ici.
        </EmptyState>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
