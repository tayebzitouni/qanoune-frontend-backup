import React from 'react'

import { ETAPES } from './data'

/**
 * The four steps of the E-Consultation, as one header.
 *
 * The funnel spans two pages — describe and pay on /reservation, then choose the
 * time on /rendez-vous/creneau — so the stepper lives here and both read it.
 * `active` is the zero-based step currently shown; every step up to it is lit.
 */
const Stepper = ({ active }: { active: number }) => (
  <>
    <div className='resa_steps'>
      {ETAPES.map((label, index) => (
        <span key={label} className={index <= active ? 'is_active' : undefined}>
          {index + 1}. {label}
        </span>
      ))}
    </div>
    <div
      className='resa_progress'
      role='progressbar'
      aria-valuemin={1}
      aria-valuemax={ETAPES.length}
      aria-valuenow={active + 1}
    >
      <div
        className='resa_progress_bar'
        style={{ width: `${((active + 1) / ETAPES.length) * 100}%` }}
      />
    </div>
  </>
)

export default Stepper
