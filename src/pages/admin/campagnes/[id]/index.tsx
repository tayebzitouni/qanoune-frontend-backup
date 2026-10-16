import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { LuPencil, LuPlay, LuSend, LuTrash2 } from 'react-icons/lu'

import CampaignsAPI, { RecipientRow } from '@/api/campaigns.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import {
  CAMPAIGN_STATUS,
  RECIPIENT_STATUS,
  SendingBanner,
} from '@/components/Admin/campaignView'
import useAsync from '@/components/Admin/useAsync'
import {
  BackLink,
  Badge,
  Button,
  Card,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  StatCard,
  TableWrap,
  TBody,
  Td,
  THead,
} from '@/components/Lv/ui'
import { frenchDateTime } from '@/components/Space/format'

const Page = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''
  const [recipientStatus, setRecipientStatus] = useState('')
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)

  const detail = useAsync(() => CampaignsAPI.get(id), [id], !!id)
  const recipients = useAsync(
    () => CampaignsAPI.recipients(id, { status: recipientStatus, limit: 100 }),
    [id, recipientStatus, detail.data?.campaign.updatedAt],
    !!id,
  )
  const segments = useAsync(() => CampaignsAPI.segments(), [])

  const campaign = detail.data?.campaign
  const sending = detail.data?.sending
  const editable = campaign && ['draft', 'simulated'].includes(campaign.status)
  const info = campaign
    ? CAMPAIGN_STATUS[campaign.status] ?? CAMPAIGN_STATUS.draft
    : null
  const segment = segments.data?.segments.find(
    (item) => item.key === campaign?.audience.segment,
  )

  const run = async (live: boolean) => {
    if (
      live &&
      !window.confirm(
        'Envoyer cette campagne pour de vrai ? Les e-mails partiront immédiatement et ne pourront pas être rappelés.',
      )
    ) {
      return
    }
    setBusy(live ? 'live' : 'dry')
    setNotice(null)
    try {
      await CampaignsAPI.run(id, live)
      setNotice({
        tone: 'success',
        text: live
          ? 'Campagne envoyée.'
          : 'Simulation terminée : aucun e-mail n’a été envoyé.',
      })
      await detail.reload()
      await recipients.reload()
    } catch (cause) {
      setNotice({ tone: 'error', text: (cause as Error).message })
    }
    setBusy('')
  }

  const remove = async () => {
    if (
      !window.confirm('Supprimer cette campagne ? Cette action est définitive.')
    )
      return
    setBusy('delete')
    try {
      await CampaignsAPI.remove(id)
      await router.push('/admin/campagnes')
    } catch (cause) {
      setNotice({ tone: 'error', text: (cause as Error).message })
      setBusy('')
    }
  }

  const by = detail.data?.byStatus ?? {}
  const rows: RecipientRow[] = recipients.data?.list ?? []

  return (
    <AdminFrame title={campaign?.name ?? 'Campagne'}>
      <BackLink href='/admin/campagnes'>Campagnes</BackLink>
      {detail.error && <Notice tone='error'>{detail.error}</Notice>}
      {!campaign && !detail.error && <Skeletons count={5} />}

      {campaign && info && (
        <>
          <Hero
            title={campaign.name}
            subtitle={`${campaign.subject} · ${segment?.label ?? campaign.audience.segment}`}
            actions={
              <>
                {editable && (
                  <Button
                    variant='hero'
                    onClick={() =>
                      router.push(`/admin/campagnes/${id}/modifier`)
                    }
                  >
                    <LuPencil /> Modifier
                  </Button>
                )}
                {editable && (
                  <Button
                    variant='gold'
                    disabled={!!busy}
                    onClick={() => run(false)}
                  >
                    <LuPlay />{' '}
                    {busy === 'dry' ? 'Simulation…' : 'Lancer la simulation'}
                  </Button>
                )}
              </>
            }
          />

          <SendingBanner sending={sending} />
          {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

          <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
            <StatCard
              icon={<LuSend />}
              value={campaign.recipientCount}
              label='Destinataires'
              hint={<Badge tone={info.tone}>{info.label}</Badge>}
            />
            <StatCard
              icon={<LuPlay />}
              value={by.dry_run ?? 0}
              label='Simulés'
            />
            <StatCard
              icon={<LuSend />}
              value={by.sent ?? 0}
              label='Envoyés'
              hint={by.failed ? `${by.failed} en échec` : undefined}
            />
            <StatCard
              icon={<LuTrash2 />}
              value={by.skipped_optout ?? 0}
              label='Désabonnés ignorés'
            />
          </div>

          <div className='mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]'>
            <Card
              title='Destinataires'
              action={
                <select
                  className={`${INPUT} !h-8 !w-auto text-xs`}
                  aria-label='Filtrer par statut'
                  value={recipientStatus}
                  onChange={(event) => setRecipientStatus(event.target.value)}
                >
                  <option value=''>Tous</option>
                  {Object.entries(RECIPIENT_STATUS).map(([value, item]) => (
                    <option key={value} value={value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              }
            >
              {rows.length ? (
                <TableWrap>
                  <THead columns={['Personne', 'Statut', 'Traité le']} />
                  <TBody>
                    {rows.map((row) => {
                      const state =
                        RECIPIENT_STATUS[row.status] ?? RECIPIENT_STATUS.pending
                      return (
                        <tr key={row.id}>
                          <Td>
                            <p className='text-sm'>{row.name || '—'}</p>
                            <p className='text-xs text-muted-foreground'>
                              {row.email}
                            </p>
                          </Td>
                          <Td>
                            <Badge tone={state.tone}>{state.label}</Badge>
                            {row.error && (
                              <p
                                className='mt-1 max-w-[16rem] truncate text-xs text-destructive'
                                title={row.error}
                              >
                                {row.error}
                              </p>
                            )}
                          </Td>
                          <Td className='whitespace-nowrap text-xs'>
                            {row.processedAt
                              ? frenchDateTime(row.processedAt)
                              : '—'}
                          </Td>
                        </tr>
                      )
                    })}
                  </TBody>
                </TableWrap>
              ) : (
                <EmptyState title='Aucun destinataire enregistré'>
                  Lancez la simulation pour voir qui recevrait cette campagne.
                </EmptyState>
              )}
              <p className='mt-3 text-xs text-muted-foreground'>
                Les adresses sont partiellement masquées dans cette liste.
              </p>
            </Card>

            <div className='space-y-6'>
              <Card title='Le message'>
                <p className='text-sm font-semibold text-primary-deep'>
                  {campaign.heading}
                </p>
                <div className='mt-2 max-h-56 overflow-y-auto rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground'>
                  {campaign.body
                    .replace(/<[^>]+>/g, ' ')
                    .replace(/\s+/g, ' ')
                    .slice(0, 600)}
                </div>
                {campaign.ctaLabel && (
                  <p className='mt-2 text-xs'>
                    Bouton : <strong>{campaign.ctaLabel}</strong> →{' '}
                    {campaign.ctaUrl}
                  </p>
                )}
              </Card>

              <Card title='Historique'>
                <dl className='space-y-1 text-sm'>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Créée</dt>
                    <dd>{frenchDateTime(campaign.createdAt)}</dd>
                  </div>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Dernier lancement</dt>
                    <dd>
                      {campaign.startedAt
                        ? frenchDateTime(campaign.startedAt)
                        : '—'}
                    </dd>
                  </div>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Mode</dt>
                    <dd>
                      {campaign.mode === 'live'
                        ? 'Envoi réel'
                        : campaign.mode === 'dry_run'
                          ? 'Simulation'
                          : '—'}
                    </dd>
                  </div>
                </dl>
              </Card>

              {editable && (
                <Card title='Envoi réel'>
                  <p className='text-sm text-muted-foreground'>
                    {sending?.allowed
                      ? 'L’envoi réel est activé sur cet environnement.'
                      : 'Indisponible sur cet environnement : il se décide dans la configuration du serveur, pas depuis cette page.'}
                  </p>
                  <Button
                    className='mt-3'
                    variant='danger'
                    disabled={!sending?.allowed || !!busy}
                    onClick={() => run(true)}
                  >
                    <LuSend /> Envoyer pour de vrai
                  </Button>
                  <Button
                    className='mt-2'
                    variant='ghost'
                    size='sm'
                    disabled={!!busy}
                    onClick={remove}
                  >
                    <LuTrash2 /> Supprimer la campagne
                  </Button>
                </Card>
              )}
            </div>
          </div>
        </>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
