import React from 'react'

import { AdminAPI } from '@/api/admin.api'
import { WeeklyHour, WeeklyHours } from '@/api/space.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { Hero } from '@/components/Lv/ui'
import WeekEditor from '@/components/Lv/WeekEditor'

const Page = () => (
  <AdminFrame title='Horaires'>
    <Hero
      title='Horaires de l’équipe'
      subtitle='Plages ouvertes aux E-Consultations. La page de réservation propose des créneaux dans ces horaires, du lundi au samedi.'
    />
    <WeekEditor
      load={() => AdminAPI.get<WeeklyHours>('space/hours')}
      save={(hours: WeeklyHour[]) =>
        AdminAPI.put<WeeklyHours>('space/hours', { hours })
      }
      savedMessage='Horaires enregistrés : la réservation les utilise dès maintenant.'
    />
  </AdminFrame>
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
