import React from 'react'
import { FaCheck } from 'react-icons/fa'

export type StepKey = 'prestation' | 'creneau' | 'coordonnees' | 'recapitulatif'

export const STEPS: { key: StepKey; label: string }[] = [
  { key: 'prestation', label: 'Prestation' },
  { key: 'creneau', label: 'Créneau' },
  { key: 'coordonnees', label: 'Coordonnées' },
  { key: 'recapitulatif', label: 'Confirmation' },
]

type Props = {
  current: StepKey
  /** Steps already completed, so they can be revisited. */
  furthest: number
  onJump: (index: number) => void
}

/**
 * Where the visitor is in the booking, and how much is left.
 *
 * A completed step is clickable — going back to change a slot is the most
 * likely thing someone wants, and making them cancel and start over for it
 * would be the whole reason a stepped flow feels worse than a single page.
 */
const Stepper = ({ current, furthest, onJump }: Props) => {
  const index = STEPS.findIndex((s) => s.key === current)

  return (
    <nav className='booking_stepper' aria-label='Étapes de la réservation'>
      {STEPS.map((step, i) => {
        const done = i < index
        const active = i === index
        const reachable = i <= furthest

        return (
          <button
            key={step.key}
            type='button'
            className={`step ${active ? 'is_active' : ''} ${
              done ? 'is_done' : ''
            }`}
            onClick={() => reachable && onJump(i)}
            disabled={!reachable}
            aria-current={active ? 'step' : undefined}
          >
            <span className='bullet'>{done ? <FaCheck /> : i + 1}</span>
            <span className='label'>{step.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default Stepper
