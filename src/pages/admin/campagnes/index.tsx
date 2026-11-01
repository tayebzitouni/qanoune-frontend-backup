import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { LuFileText, LuMegaphone, LuPlus } from 'react-icons/lu'

import CampaignsAPI, { CampaignRecord } from '@/api/campaigns.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { CAMPAIGN_STATUS, SendingBanner } from '@/components/Admin/campaignView'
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
} from '@/components/Lv/ui'
import { frenchDate } from '@/components/Space/format'

const Page = () => {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const sending = useAsync(() => CampaignsAPI.segments(), [])
  const list = useAsync(
    () => CampaignsAPI.list({ search: search.trim(), status, limit: 50 }),
    [search, status],
  )
  const segmentLabel = (key: string) =>
    sending.data?.segments.find((segment) => segment.key === key)?.label ?? key

  const rows: CampaignRecord[] = list.data?.list ?? []

  return (
    <AdminFrame title='Campagnes'>
      <Hero
        title='Campagnes e-mail'
        subtitle='Écrivez un message, choisissez qui le reçoit, vérifiez l’aperçu, puis lancez. Chaque envoi laisse une trace : qui, quand, avec quel résultat.'
        actions={
          <div className='flex flex-wrap gap-2'>
            <Button
              variant='outline'
              onClick={() => router.push('/admin/campagnes/modeles')}
            >
              <LuFileText /> Modèles
            </Button>
            <Button
              variant='gold'
              onClick={() => router.push('/admin/campagnes/nouvelle')}
            >
              <LuPlus /> Nouvelle campagne
            </Button>
          </div>
        }
      />

      <SendingBanner sending={sending.data?.sending} />
      {list.error && <Notice tone='error'>{list.error}</Notice>}

      <div className='mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]'>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder='Nom ou objet'
        />
        <label>
          <span className='sr-only'>Statut</span>
          <select
            className={INPUT}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value=''>Tous les statuts</option>
            {Object.entries(CAMPAIGN_STATUS).map(([value, info]) => (
              <option key={value} value={value}>
                {info.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.loading && !list.data ? (
        <Skeletons count={4} />
      ) : rows.length ? (
        <TableWrap>
          <THead
            columns={[
              'Campagne',
              'Audience',
              'Statut',
              'Destinataires',
              'Ignorés',
              'Échecs',
              'Créée',
            ]}
          />
          <TBody>
            {rows.map((campaign) => {
              const info =
                CAMPAIGN_STATUS[campaign.status] ?? CAMPAIGN_STATUS.draft
              return (
                <tr
                  key={campaign.id}
                  className='cursor-pointer hover:bg-muted/40'
                  onClick={() => router.push(`/admin/campagnes/${campaign.id}`)}
                >
                  <Td>
                    <p className='font-medium text-primary-deep'>
                      {campaign.name}
                    </p>
                    <p className='max-w-xs truncate text-xs text-muted-foreground'>
                      {campaign.subject}
                    </p>
                  </Td>
                  <Td>{segmentLabel(campaign.audience.segment)}</Td>
                  <Td>
                    <Badge tone={info.tone}>{info.label}</Badge>
                    {campaign.mode === 'dry_run' && (
                      <span className='ml-1 text-xs text-muted-foreground'>
                        (simulation)
                      </span>
                    )}
                  </Td>
                  <Td>{campaign.recipientCount}</Td>
                  <Td>{campaign.skippedCount}</Td>
                  <Td>{campaign.failedCount}</Td>
                  <Td className='whitespace-nowrap'>
                    {frenchDate(campaign.createdAt)}
                  </Td>
                </tr>
              )
            })}
          </TBody>
        </TableWrap>
      ) : (
        <EmptyState icon={<LuMegaphone />} title='Aucune campagne'>
          {search || status
            ? 'Aucune campagne ne correspond à cette recherche.'
            : 'Créez votre première campagne : un message, une audience, un aperçu.'}
        </EmptyState>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
