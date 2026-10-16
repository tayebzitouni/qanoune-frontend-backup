import React from 'react'

import AdminFrame from '@/components/Admin/AdminFrame'
import CampaignForm from '@/components/Admin/CampaignForm'
import { BackLink, Hero } from '@/components/Lv/ui'

const Page = () => (
  <AdminFrame title='Nouvelle campagne'>
    <BackLink href='/admin/campagnes'>Campagnes</BackLink>
    <Hero
      title='Nouvelle campagne'
      subtitle='Un message, une audience, un aperçu. Rien n’est envoyé tant que vous ne lancez pas la campagne.'
    />
    <CampaignForm />
  </AdminFrame>
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
