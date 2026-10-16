import { useRouter } from 'next/router'
import React from 'react'

import CampaignsAPI, { toInput } from '@/api/campaigns.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import CampaignForm from '@/components/Admin/CampaignForm'
import useAsync from '@/components/Admin/useAsync'
import { BackLink, Hero, Notice, Skeletons } from '@/components/Lv/ui'

const Page = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''
  const detail = useAsync(() => CampaignsAPI.get(id), [id], !!id)
  const locked =
    detail.data && !['draft', 'simulated'].includes(detail.data.campaign.status)

  return (
    <AdminFrame title='Modifier la campagne'>
      <BackLink href={`/admin/campagnes/${id}`}>Campagne</BackLink>
      <Hero
        title='Modifier la campagne'
        subtitle='Enregistrer remet la campagne en brouillon : il faudra la relancer.'
      />
      {detail.error && <Notice tone='error'>{detail.error}</Notice>}
      {!detail.data && !detail.error && <Skeletons count={5} />}
      {locked && (
        <Notice tone='warn'>
          Cette campagne a déjà été envoyée : elle ne peut plus être modifiée.
          Dupliquez-la en créant une nouvelle campagne.
        </Notice>
      )}
      {detail.data && !locked && (
        <CampaignForm id={id} initial={toInput(detail.data.campaign)} />
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
