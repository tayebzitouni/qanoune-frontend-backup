import React, { useEffect } from 'react'
import { LuX } from 'react-icons/lu'

/**
 * A window centred over the page it was opened from, with its own scrolling body
 * and an optional footer that stays in view (the confirm button never needs a
 * scroll to be found). Escape and a click outside close it.
 */
const Modal = ({
  title,
  subtitle,
  onClose,
  footer,
  wide = false,
  children,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  footer?: React.ReactNode
  wide?: boolean
  children: React.ReactNode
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
      aria-label={title}
    >
      <button
        type='button'
        aria-label='Fermer'
        className='absolute inset-0 cursor-default bg-primary-deep/50'
        onClick={onClose}
      />
      <div
        className={`relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-background shadow-lift ${
          wide ? 'max-w-2xl' : 'max-w-lg'
        }`}
      >
        <header className='bg-hero-gradient flex items-start justify-between gap-3 px-5 py-4 text-primary-foreground'>
          <div className='min-w-0'>
            <h2 className='text-lg font-semibold'>{title}</h2>
            {subtitle && (
              <p className='text-sm text-primary-foreground/80'>{subtitle}</p>
            )}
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
        <div className='overflow-y-auto bg-muted/30 p-4 sm:p-5'>{children}</div>
        {footer && (
          <footer className='flex flex-wrap items-center justify-end gap-3 border-t border-border bg-background px-5 py-3'>
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}

export default Modal
