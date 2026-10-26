import React, { useEffect } from 'react'
import { LuX } from 'react-icons/lu'

import SpaceAPI, { WeeklyHour } from '@/api/space.api'
import WeekEditor from '@/components/Lv/WeekEditor'

/**
 * The cabinet's weekly opening hours, edited in a window over the page it was
 * opened from: closing it leaves the person exactly where they were.
 */
const HoursDialog = ({
  onClose,
  onSaved,
}: {
  onClose: () => void
  onSaved: (hours: WeeklyHour[]) => void
}) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className='fixed inset-0 z-50 grid place-items-center p-4'
      role='dialog'
      aria-modal='true'
      aria-label='Mes horaires'
    >
      <button
        type='button'
        aria-label='Fermer'
        className='absolute inset-0 cursor-default bg-primary-deep/50'
        onClick={onClose}
      />
      <div className='relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-background shadow-lift'>
        <header className='bg-hero-gradient flex items-start justify-between gap-3 px-5 py-4 text-primary-foreground'>
          <div className='min-w-0'>
            <h2 className='text-lg font-semibold'>Mes horaires</h2>
            <p className='text-sm text-primary-foreground/80'>
              Les plages sur lesquelles les clients peuvent réserver.
            </p>
          </div>
          <button
            type='button'
            aria-label='Fermer'
            onClick={onClose}
            className='rounded-md p-1.5 text-primary-foreground/80 hover:bg-primary-foreground/10'
          >
            <LuX className='size-5' />
          </button>
        </header>
        <div className='overflow-y-auto bg-muted/30 p-4'>
          <WeekEditor
            compact
            load={SpaceAPI.hours}
            save={async (hours) => {
              const saved = await SpaceAPI.saveHours(hours)
              onSaved(saved.hours)
              return saved
            }}
            savedMessage='Horaires enregistrés : les clients ne verront que ces plages.'
          />
        </div>
      </div>
    </div>
  )
}

export default HoursDialog
