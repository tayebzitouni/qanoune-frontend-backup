import Link from 'next/link'
import React, { useState } from 'react'
import { LuDownload, LuScale, LuSearch } from 'react-icons/lu'

import { AdminAccount, AdminAPI, accountName, Listing } from '@/api/admin.api'
import {
  cabinetStatus,
  documentsStatus,
  placeOf,
  planLabel,
} from '@/components/Admin/accountView'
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

const PAGE_SIZE = 20

const PROFESSIONS: [string, string][] = [
  ['avocat', 'Avocat'],
  ['notaire', 'Notaire'],
  ['e-comptable', 'Expert-comptable'],
  ['huissier', 'Huissier'],
  ['commissaire-aux-comptes', 'Commissaire aux comptes'],
]
const COUNTRIES = [
  'Algérie',
  'Tunisie',
  'Maroc',
  'France',
  'Belgique',
  'Mauritanie',
]
const OFFERS: [string, string][] = [
  ['plan-marhaba', 'Access'],
  ['plan-oustad', 'Access Plus'],
  ['plan-suits', 'Access Suits'],
]
const STATUSES: [string, string][] = [
  ['active', 'Actif'],
  ['pending', 'À valider'],
  ['suspended', 'Suspendu'],
]

const Page = () => {
  const [search, setSearch] = useState('')
  const [profession, setProfession] = useState('')
  const [country, setCountry] = useState('')
  const [plan, setPlan] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)

  const [exporting, setExporting] = useState(false)

  // The whole filtered list, not just the page on screen.
  const exportCsv = async () => {
    setExporting(true)
    try {
      const all = await fetchAllPages((nextPage, limit) =>
        AdminAPI.get<Listing<AdminAccount>>('accounts', {
          type: 'PRO',
          limit,
          page: nextPage,
          search: search.trim(),
          profession: profession || undefined,
          country: country || undefined,
          plan: plan || undefined,
          isConfirmed:
            status === 'pending'
              ? false
              : status === 'active'
                ? true
                : undefined,
        }),
      )
      downloadCsv(
        `cabinets-${new Date().toISOString().slice(0, 10)}.csv`,
        toCsv(
          [
            'Nom',
            'Profession',
            'Lieu',
            'Offre',
            'Statut',
            'Documents',
            'Inscrit le',
          ],
          all.map((account) => [
            accountName(account),
            account.profession ?? '',
            placeOf(account),
            planLabel(account),
            cabinetStatus(account).label,
            documentsStatus(account).label,
            account.createdAt,
          ]),
        ),
      )
    } finally {
      setExporting(false)
    }
  }

  const { data, loading, error } = useAsync(
    () =>
      AdminAPI.get<Listing<AdminAccount>>('accounts', {
        type: 'PRO',
        limit: PAGE_SIZE,
        page,
        search: search.trim(),
        profession: profession || undefined,
        country: country || undefined,
        plan: plan || undefined,
        // "À valider" and "Actif" are the two halves of isConfirmed; a
        // suspended account can be either, so it is filtered on the page.
        isConfirmed:
          status === 'pending' ? false : status === 'active' ? true : undefined,
      }),
    [search, profession, country, plan, status, page],
  )

  const rows = (data?.list ?? []).filter((account) => {
    const state = cabinetStatus(account).key
    if (status === 'suspended') return state === 'suspended'
    if (status === 'active') return state === 'active'
    if (status === 'pending') return state === 'pending'
    return true
  })
  const pages = Math.max(Math.ceil((data?.count ?? 0) / PAGE_SIZE), 1)

  const change = (setter: (value: string) => void) => (value: string) => {
    setter(value)
    setPage(0)
  }

  return (
    <AdminFrame title='Cabinets'>
      <Hero
        title='Cabinets'
        subtitle='Validez les dossiers, suivez les offres et l’état des documents.'
        actions={
          <Button variant='gold' disabled={exporting} onClick={exportCsv}>
            <LuDownload /> {exporting ? 'Export…' : 'Exporter en CSV'}
          </Button>
        }
      />

      <FilterBar className='sm:grid-cols-2 lg:grid-cols-5'>
        <label className='relative lg:col-span-1'>
          <span className='sr-only'>Rechercher</span>
          <LuSearch className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <input
            className={`${INPUT} pl-9`}
            placeholder='Nom du cabinet'
            value={search}
            onChange={(event) => change(setSearch)(event.target.value)}
          />
        </label>
        {(
          [
            ['Profession', profession, setProfession, PROFESSIONS],
            [
              'Pays',
              country,
              setCountry,
              COUNTRIES.map((c) => [c, c] as [string, string]),
            ],
            ['Offre', plan, setPlan, OFFERS],
            ['Statut', status, setStatus, STATUSES],
          ] as [string, string, (v: string) => void, [string, string][]][]
        ).map(([label, value, setter, options]) => (
          <label key={label}>
            <span className='sr-only'>{label}</span>
            <select
              className={INPUT}
              value={value}
              onChange={(event) => change(setter)(event.target.value)}
            >
              <option value=''>{label} : tous</option>
              {options.map(([optionValue, optionLabel]) => (
                <option key={optionValue} value={optionValue}>
                  {optionLabel}
                </option>
              ))}
            </select>
          </label>
        ))}
      </FilterBar>

      {error && <Notice tone='error'>{error}</Notice>}

      {loading && !data ? (
        <Skeletons count={6} />
      ) : rows.length ? (
        <>
          <TableWrap>
            <THead
              columns={[
                'Cabinet',
                'Profession',
                'Ville',
                'Offre',
                'Statut',
                'Documents',
              ]}
            />
            <TBody>
              {rows.map((account) => {
                const name = accountName(account)
                const state = cabinetStatus(account)
                const documents = documentsStatus(account)
                return (
                  <tr key={account.id} className='hover:bg-muted/40'>
                    <Td>
                      <Link href={`/admin/cabinets/${account.id}`}>
                        <a className='flex items-center gap-3 font-medium text-primary-deep hover:underline'>
                          <Avatar name={name} />
                          {name}
                        </a>
                      </Link>
                    </Td>
                    <Td>{account.profession || '—'}</Td>
                    <Td>{placeOf(account) || '—'}</Td>
                    <Td>{planLabel(account)}</Td>
                    <Td>
                      <Badge tone={state.tone}>{state.label}</Badge>
                    </Td>
                    <Td>
                      <Badge tone={documents.tone}>{documents.label}</Badge>
                    </Td>
                  </tr>
                )
              })}
            </TBody>
          </TableWrap>

          {pages > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
              <span>
                Page {page + 1} sur {pages} · {data?.count} cabinets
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
        <EmptyState icon={<LuScale />} title='Aucun cabinet ne correspond'>
          Modifiez les filtres, ou attendez les prochaines inscriptions.
        </EmptyState>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
