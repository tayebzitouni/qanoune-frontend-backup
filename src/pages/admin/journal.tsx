import React, { useState } from 'react'
import { LuDownload, LuHistory } from 'react-icons/lu'

import CampaignsAPI, { AuditEntry } from '@/api/campaigns.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  SearchField,
  Skeletons,
  TableWrap,
  TBody,
  Td,
  THead,
  Tone,
} from '@/components/Lv/ui'
import { downloadCsv, toCsv } from '@/components/Space/csv'
import { frenchDateTime } from '@/components/Space/format'

/** The verbs the back end writes, as the team reads them. */
const ACTIONS: Record<string, { label: string; tone: Tone }> = {
  'cabinet.approved': { label: 'Cabinet approuvé', tone: 'success' },
  'account.suspended': { label: 'Compte suspendu', tone: 'danger' },
  'account.reactivated': { label: 'Compte réactivé', tone: 'success' },
  'account.edited': { label: 'Profil modifié', tone: 'info' },
  'document.rejected': { label: 'Document refusé', tone: 'warn' },
  'appointment.status': { label: 'Rendez-vous', tone: 'info' },
  'article.status': { label: 'Article', tone: 'info' },
  'article.deleted': { label: 'Article supprimé', tone: 'danger' },
  'plan.updated': { label: 'Offre modifiée', tone: 'info' },
  'campaign.created': { label: 'Campagne créée', tone: 'muted' },
  'campaign.updated': { label: 'Campagne modifiée', tone: 'muted' },
  'campaign.deleted': { label: 'Campagne supprimée', tone: 'danger' },
  'campaign.simulated': { label: 'Campagne simulée', tone: 'info' },
  'campaign.sent': { label: 'Campagne envoyée', tone: 'warn' },
  'optout.added': { label: 'Désabonnement ajouté', tone: 'muted' },
  'optout.removed': { label: 'Désabonnement retiré', tone: 'muted' },
}

const FILTERS: [string, string][] = [
  ['', 'Toute l’activité'],
  ['cabinet.', 'Cabinets'],
  ['account.', 'Comptes'],
  ['document.', 'Documents'],
  ['appointment.', 'Rendez-vous'],
  ['article.', 'Articles'],
  ['plan.', 'Offres'],
  ['campaign.', 'Campagnes'],
  ['optout.', 'Désabonnements'],
]

const PAGE_SIZE = 50

const Page = () => {
  const [search, setSearch] = useState('')
  const [action, setAction] = useState('')
  const [page, setPage] = useState(0)

  const list = useAsync(
    () =>
      CampaignsAPI.audit({
        search: search.trim(),
        action,
        page,
        limit: PAGE_SIZE,
      }),
    [search, action, page],
  )
  const rows: AuditEntry[] = list.data?.list ?? []
  const pages = Math.max(Math.ceil((list.data?.count ?? 0) / PAGE_SIZE), 1)

  const exportCsv = () =>
    downloadCsv(
      `journal-activite-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(
        ['Date', 'Qui', 'Action', 'Détail'],
        rows.map((row) => [
          row.createdAt,
          row.actorLabel,
          ACTIONS[row.action]?.label ?? row.action,
          row.summary,
        ]),
      ),
    )

  return (
    <AdminFrame title='Journal d’activité'>
      <Hero
        title='Journal d’activité'
        subtitle='Qui a fait quoi sur la plateforme : approbations, suspensions, modifications, publications, campagnes.'
        actions={
          <Button variant='gold' disabled={!rows.length} onClick={exportCsv}>
            <LuDownload /> Exporter la page en CSV
          </Button>
        }
      />
      {list.error && <Notice tone='error'>{list.error}</Notice>}

      <div className='mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]'>
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value)
            setPage(0)
          }}
          placeholder='Personne ou détail'
        />
        <label>
          <span className='sr-only'>Type d’activité</span>
          <select
            className={INPUT}
            value={action}
            onChange={(event) => {
              setAction(event.target.value)
              setPage(0)
            }}
          >
            {FILTERS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.loading && !list.data ? (
        <Skeletons count={6} />
      ) : rows.length ? (
        <>
          <TableWrap>
            <THead columns={['Date', 'Qui', 'Action', 'Détail']} />
            <TBody>
              {rows.map((row) => {
                const info = ACTIONS[row.action]
                return (
                  <tr key={row.id}>
                    <Td className='whitespace-nowrap text-xs'>
                      {frenchDateTime(row.createdAt)}
                    </Td>
                    <Td className='whitespace-nowrap'>{row.actorLabel}</Td>
                    <Td>
                      <Badge tone={info?.tone ?? 'muted'}>
                        {info?.label ?? row.action}
                      </Badge>
                    </Td>
                    <Td>{row.summary}</Td>
                  </tr>
                )
              })}
            </TBody>
          </TableWrap>
          {pages > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
              <span>
                Page {page + 1} sur {pages} · {list.data?.count} entrées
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
        <EmptyState icon={<LuHistory />} title='Aucune activité'>
          {search || action
            ? 'Aucune entrée ne correspond à cette recherche.'
            : 'Les actions de l’équipe apparaîtront ici à mesure qu’elles sont faites.'}
        </EmptyState>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
