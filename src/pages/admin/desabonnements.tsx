import React, { useState } from 'react'
import { LuMailX, LuPlus, LuTrash2 } from 'react-icons/lu'

import CampaignsAPI from '@/api/campaigns.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  Card,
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

const SOURCES: Record<string, string> = {
  link: 'Lien dans un e-mail',
  admin: 'Équipe Qanoune',
  complaint: 'Plainte',
  import: 'Import',
}

const Page = () => {
  const [search, setSearch] = useState('')
  const [email, setEmail] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)

  const list = useAsync(() => CampaignsAPI.optouts(search.trim()), [search])

  const add = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setNotice(null)
    try {
      await CampaignsAPI.addOptout(email.trim(), reason.trim() || undefined)
      setEmail('')
      setReason('')
      setNotice({
        tone: 'success',
        text: 'Adresse ajoutée : elle ne recevra plus de campagne.',
      })
      await list.reload()
    } catch (cause) {
      setNotice({ tone: 'error', text: (cause as Error).message })
    }
    setBusy(false)
  }

  const remove = async (id: string, address: string) => {
    if (
      !window.confirm(
        `Retirer ${address} de la liste ? Elle pourra de nouveau recevoir des campagnes.`,
      )
    )
      return
    try {
      await CampaignsAPI.removeOptout(id)
      await list.reload()
    } catch (cause) {
      setNotice({ tone: 'error', text: (cause as Error).message })
    }
  }

  const rows = list.data?.list ?? []

  return (
    <AdminFrame title='Désabonnements'>
      <Hero
        title='Désabonnements'
        subtitle='Les adresses qui ne doivent plus recevoir de campagnes. Une adresse désabonnée est ignorée par toutes les campagnes, quelle que soit l’audience.'
      />
      {(notice || list.error) && (
        <Notice tone={notice?.tone ?? 'error'}>
          {notice?.text ?? list.error}
        </Notice>
      )}

      <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[320px_minmax(0,1fr)]'>
        <Card title='Désabonner une adresse' className='h-fit'>
          <form onSubmit={add} className='space-y-3'>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Adresse e-mail
              </span>
              <input
                required
                type='email'
                className={INPUT}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Motif (optionnel)
              </span>
              <input
                className={INPUT}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
            <Button type='submit' disabled={busy}>
              <LuPlus /> Ajouter
            </Button>
          </form>
        </Card>

        <div>
          <div className='mb-4 max-w-md'>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder='Rechercher une adresse'
            />
          </div>
          {list.loading && !list.data ? (
            <Skeletons count={4} />
          ) : rows.length ? (
            <TableWrap>
              <THead columns={['Adresse', 'Origine', 'Date', '']} />
              <TBody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <Td className='font-medium'>{row.email}</Td>
                    <Td>
                      <Badge tone='muted'>
                        {SOURCES[row.source] ?? row.source}
                      </Badge>
                      {row.reason && (
                        <span className='ml-2 text-xs text-muted-foreground'>
                          {row.reason}
                        </span>
                      )}
                    </Td>
                    <Td className='whitespace-nowrap'>
                      {frenchDate(row.createdAt)}
                    </Td>
                    <Td>
                      <Button
                        size='sm'
                        variant='ghost'
                        onClick={() => remove(row.id, row.email)}
                      >
                        <LuTrash2 /> Retirer
                      </Button>
                    </Td>
                  </tr>
                ))}
              </TBody>
            </TableWrap>
          ) : (
            <EmptyState icon={<LuMailX />} title='Aucun désabonnement'>
              Les personnes qui cliquent sur « Se désabonner » dans un e-mail
              apparaissent ici.
            </EmptyState>
          )}
        </div>
      </div>
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
