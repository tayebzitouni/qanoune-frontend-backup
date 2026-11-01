import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { LuDownload, LuFileText, LuFolderOpen } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  EmptyState,
  FilterBar,
  Hero,
  Notice,
  Pills,
  SearchField,
  Skeletons,
  Tone,
} from '@/components/Lv/ui'

type Source = 'consultation' | 'cabinet' | 'suits' | 'remboursement'

type DocumentItem = {
  key: string
  source: Source
  sourceLabel: string
  label: string
  fileName: string
  mimeType: string | null
  sizeBytes: number | null
  uploadedAt: string
  owner: { accountId: string; name: string; type: string }
  context: { label: string; link: string }
  href: string
}

type Listing = {
  list: DocumentItem[]
  count: number
  counts: Record<Source, number>
}

const PAGE_SIZE = 25

const SOURCE_TONE: Record<Source, Tone> = {
  consultation: 'info',
  cabinet: 'success',
  suits: 'warn',
  remboursement: 'muted',
}

const size = (bytes: number | null): string =>
  bytes === null
    ? ''
    : bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
      : `${Math.max(Math.round(bytes / 1024), 1)} Ko`

const day = (iso: string): string =>
  new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

const ownerLink = (owner: DocumentItem['owner']): string =>
  owner.type === 'PRO'
    ? `/admin/cabinets/${owner.accountId}`
    : `/admin/clients/${owner.accountId}`

/**
 * Every document the platform holds, in one place: what clients attached to their
 * consultations, the papers of cabinets and of Suits applicants, and what came
 * with a refund request. Filter by kind, or look for one person.
 */
const Page = () => {
  const router = useRouter()
  const [kind, setKind] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  // ?person=<account id> comes from a client's or a cabinet's page.
  const person =
    typeof router.query.person === 'string' ? router.query.person : ''

  const { data, loading, error } = useAsync(
    () =>
      AdminAPI.get<Listing>('documents', {
        kind: kind || undefined,
        q: search.trim() || undefined,
        accountId: person || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [kind, search, page, person],
  )

  const counts = data?.counts
  const total = counts
    ? counts.consultation + counts.cabinet + counts.suits + counts.remboursement
    : undefined
  const pages = Math.max(Math.ceil((data?.count ?? 0) / PAGE_SIZE), 1)

  return (
    <AdminFrame title='Documents'>
      <Hero
        title='Documents'
        subtitle='Tous les documents de la plateforme au même endroit : pièces jointes des consultations, pièces des cabinets et des demandes Suits, justificatifs de remboursement. Filtrez par type ou cherchez une personne.'
      />

      <div className='mb-4'>
        <Pills
          label='Type de document'
          value={kind}
          onChange={(next) => {
            setKind(next)
            setPage(0)
          }}
          options={[
            { value: '', label: 'Tous', count: total },
            {
              value: 'consultation',
              label: 'E-Consultations',
              count: counts?.consultation,
            },
            { value: 'cabinet', label: 'Cabinets', count: counts?.cabinet },
            { value: 'suits', label: 'Suits', count: counts?.suits },
            {
              value: 'remboursement',
              label: 'Remboursements',
              count: counts?.remboursement,
            },
          ]}
        />
      </div>

      <FilterBar className='sm:max-w-xl'>
        <SearchField
          value={search}
          onChange={(next) => {
            setSearch(next)
            setPage(0)
          }}
          placeholder='Client, cabinet ou nom de fichier…'
        />
      </FilterBar>

      {person && (
        <Notice tone='info'>
          Documents d’une seule personne.{' '}
          <Link href='/admin/documents'>
            <a className='underline'>Voir tous les documents</a>
          </Link>
        </Notice>
      )}
      {error && <Notice tone='error'>{error}</Notice>}

      {loading && !data ? (
        <Skeletons count={6} />
      ) : data?.list.length ? (
        <>
          <ul className='space-y-3'>
            {data.list.map((doc) => (
              <li
                key={doc.key}
                className='flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-card p-4 shadow-card'
              >
                <span className='grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary'>
                  <LuFileText className='size-5' />
                </span>
                <div className='min-w-0 flex-1'>
                  <div className='mb-0.5 flex flex-wrap items-center gap-2'>
                    <Badge tone={SOURCE_TONE[doc.source]}>
                      {doc.sourceLabel}
                    </Badge>
                    <span className='truncate text-sm font-medium'>
                      {doc.fileName}
                    </span>
                    <span className='text-xs text-muted-foreground'>
                      {[
                        doc.label !== doc.fileName ? doc.label : '',
                        size(doc.sizeBytes),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                  <p className='text-sm text-muted-foreground'>
                    <Link href={ownerLink(doc.owner)}>
                      <a className='font-medium text-foreground hover:underline'>
                        {doc.owner.name}
                      </a>
                    </Link>{' '}
                    ({doc.owner.type === 'PRO' ? 'cabinet' : 'client'}) ·{' '}
                    <Link href={doc.context.link}>
                      <a className='hover:underline'>{doc.context.label}</a>
                    </Link>{' '}
                    · {day(doc.uploadedAt)}
                  </p>
                </div>
                <a
                  href={`/api/admin-proxy/${doc.href}`}
                  className='inline-flex h-8 items-center gap-2 rounded-full border border-input bg-background px-3 text-xs font-medium shadow-sm hover:bg-accent'
                >
                  <LuDownload className='size-4' /> Ouvrir
                </a>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
              <span>
                Page {page + 1} sur {pages} · {data.count} documents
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
        <EmptyState icon={<LuFolderOpen />} title='Aucun document'>
          {search || kind || person
            ? 'Aucun document ne correspond à ces filtres.'
            : 'Les documents envoyés par les clients et les cabinets apparaîtront ici.'}
        </EmptyState>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
