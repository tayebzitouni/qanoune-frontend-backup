import React from 'react'
import { LuCheck } from 'react-icons/lu'

export const REGISTRATION_STEPS = [
  'Offre',
  'Paiement',
  'Profil',
  'E-mail',
] as const

type Props = {
  /** 0 = Offre … 3 = E-mail. Earlier steps show as done. */
  current: 0 | 1 | 2 | 3
}

/** Where a cabinet is in joining: offer, payment, profile, e-mail. */
const RegistrationSteps = ({ current }: Props) => (
  <ol className='ob_steps co_steps' aria-label='Étapes de l’inscription'>
    {REGISTRATION_STEPS.map((label, index) => (
      <li
        key={label}
        className={`ob_step ${
          index < current ? 'is_done' : index === current ? 'is_current' : ''
        }`}
        aria-current={index === current ? 'step' : undefined}
      >
        <span className='ob_step_dot'>
          {index < current ? <LuCheck /> : index + 1}
        </span>
        <span className='ob_step_label'>{label}</span>
      </li>
    ))}
  </ol>
)

export default RegistrationSteps
