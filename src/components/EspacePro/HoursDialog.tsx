import React from 'react'

import SpaceAPI, { WeeklyHour } from '@/api/space.api'
import { SidePanel } from '@/components/Lv/ui'
import WeekEditor from '@/components/Lv/WeekEditor'

/**
 * The cabinet's weekly opening hours, edited over the page it was opened from:
 * closing it leaves the person exactly where they were.
 */
const HoursDialog = ({
  onClose,
  onSaved,
}: {
  onClose: () => void
  onSaved: (hours: WeeklyHour[]) => void
}) => (
  <SidePanel
    title='Mes horaires'
    subtitle='Les plages sur lesquelles les clients peuvent réserver.'
    onClose={onClose}
  >
    <WeekEditor
      load={SpaceAPI.hours}
      save={async (hours) => {
        const saved = await SpaceAPI.saveHours(hours)
        onSaved(saved.hours)
        return saved
      }}
      savedMessage='Horaires enregistrés : les clients ne verront que ces plages.'
    />
  </SidePanel>
)

export default HoursDialog
