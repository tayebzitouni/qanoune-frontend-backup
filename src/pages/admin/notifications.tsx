import React from 'react'

import AdminFrame from '@/components/Admin/AdminFrame'
import { Hero } from '@/components/Lv/ui'
import { NotificationsPanel } from '@/components/Space/Notifications'

const Page = () => (
  <AdminFrame title='Notifications'>
    <Hero
      title='Notifications'
      subtitle='Documents à vérifier, articles à relire, nouvelles inscriptions : ce qui attend l’équipe.'
    />
    <NotificationsPanel />
  </AdminFrame>
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
