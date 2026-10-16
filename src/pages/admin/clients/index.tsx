import Link from 'next/link'
import React, { useState } from 'react'
import { LuDownload, LuSearch, LuUsers } from 'react-icons/lu'

import { AdminAccount, AdminAPI, accountName, Listing } from '@/api/admin.api'
import { currentSubscription } from '@/components/Admin/accountView'
import AdminFrame from '@/components/Admin/AdminFrame'
import { fetchAllPages } from '@/components/Admin/exportAll'
import { downloadCsv, toCsv } from '@/components/Space/csv'
import useAsync from '@/components/Admin/useAsync'
import {
  Avatar,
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
import { frenchDate } from '@/components/Space/format'

const PAGE_SIZE = 20
const COUNTRIES = [
  'Algérie',
  'Tunisie',
  'Maroc',
  'France',
  'Belgique',
  'Mauritanie',
]

const Page = () => {
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const [subscribed, setSubscribed] = useState('')
  const [page, setPage] = useState(0)

  const [exporting, setExporting] = useState(false)

  const exportCsv = async () => {
    setExporting(true)
    try {
      const all = await fetchAllPages((nextPage, limit) =>
        AdminAPI.get<Listing<AdminAccount>>('accounts', {
          type: 'CLIENT',
          limit,
          page: nextPage,
          search: search.trim(),
          country: country || undefined,
        }),
      )
      downloadCsv(
        `clients-${new Date().toISOString().slice(0, 10)}.csv`,
        toCsv(
          ['Nom', 'Pays', 'Abonnement', 'Échéance', 'Statut', 'Inscrit le'],
          all.map((account) => {
            const subscription = currentSubscription(account)
            const active = subscription?.status === 'succeed'
            return [
              accountName(account),
              account.addresses?.[0]?.country ?? '',
              active ? subscription?.plan?.displayName ?? '' : 'Aucun',
              active ? subscription?.expireAt ?? '' : '',
              account.isActivated ? 'Actif' : 'Suspendu',
              account.createdAt,
            ]
          }),
        ),
      )
    } finally {
      setExporting(false)
    }
  }

  const { data, loading, error } = useAsync(
    () =>
      AdminAPI.get<Listing<AdminAccount>>('accounts', {
        type: 'CLIENT',
        limit: PAGE_SIZE,
        page,
        search: search.trim(),
        country: country || undefined,
      }),
    [search, country, page],
  )

  const rows = (data?.list ?? []).filter((account) => {
    const active = currentSubscription(account)?.status === 'succeed'
    if (subscribed === 'yes') return active
    if (subscribed === 'no') return !active
    return true
  })
  const pages = Math.max(Math.ceil((data?.count ?? 0) / PAGE_SIZE), 1)

  return (
    <AdminFrame title='Clients'>
      <Hero
        title='Clients'
        subtitle='Abonnements, consultations restantes et historique.'
        actions={
          <Button variant='gold' disabled={exporting} onClick={exportCsv}>
            <LuDownload /> {exporting ? 'Export…' : 'Exporter en CSV'}
          </Button>
        }
      />

      <FilterBar className='sm:grid-cols-3'>
        <label className='relative'>
          <span className='sr-only'>Rechercher</span>
          <LuSearch className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <input
            className={`${INPUT} pl-9`}
            placeholder='Nom du client'
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(0)
            }}
          />
        </label>
        <label>
          <span className='sr-only'>Pays</span>
          <select
            className={INPUT}
            value={country}
            onChange={(event) => {
              setCountry(event.target.value)
              setPage(0)
            }}
          >
            <option value=''>Pays : tous</option>
            {COUNTRIES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className='sr-only'>Abonnement</span>
          <select
            className={INPUT}
            value={subscribed}
            onChange={(event) => setSubscribed(event.target.value)}
          >
            <option value=''>Abonnement : tous</option>
            <option value='yes'>Abonnés</option>
            <option value='no'>Sans abonnement</option>
          </select>
        </label>
      </FilterBar>

      {error && <Notice tone='error'>{error}</Notice>}

      {loading && !data ? (
        <Skeletons count={6} />
      ) : rows.length ? (
        <>
          <TableWrap>
            <THead
              columns={['Client', 'Pays', 'Abonnement', 'Échéance', 'Statut']}
            />
            <TBody>
              {rows.map((account) => {
                const name = accountName(account)
                const subscription = currentSubscription(account)
                const active = subscription?.status === 'succeed'
                return (
                  <tr key={account.id} className='hover:bg-muted/40'>
                    <Td>
                      <Link href={`/admin/clients/${account.id}`}>
                        <a className='flex items-center gap-3 font-medium text-primary-deep hover:underline'>
                          <Avatar name={name} />
                          {name}
                        </a>
                      </Link>
                    </Td>
                    <Td>{account.addresses?.[0]?.country || '—'}</Td>
                    <Td>
                      {active ? subscription?.plan?.displayName : 'Aucun'}
                    </Td>
                    <Td>{active ? frenchDate(subscription?.expireAt) : '—'}</Td>
                    <Td>
                      <Badge tone={account.isActivated ? 'success' : 'danger'}>
                        {account.isActivated ? 'Actif' : 'Suspendu'}
                      </Badge>
                    </Td>
                  </tr>
                )
              })}
            </TBody>
          </TableWrap>

          {pages > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
              <span>
                Page {page + 1} sur {pages} · {data?.count} clients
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
        <EmptyState icon={<LuUsers />} title='Aucun client ne correspond'>
          Modifiez les filtres pour élargir la recherche.
        </EmptyState>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
