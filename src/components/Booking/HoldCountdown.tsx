import React, { useEffect, useState } from 'react'

import { formatCountdown } from './format'

type Props = {
  /** When the hold lapses, ISO. */
  expiresAt: string
  onExpired?: () => void
}

/**
 * How long a slot stays held.
 *
 * The issue asks for a countdown "during payment". With SATIM that is a
 * redirect — the payer is on the gateway's own site and we cannot draw
 * anything there. So the countdown lives where it can actually be seen and
 * still means something: against a booking still awaiting payment, in the
 * visitor's own list. It is also the right place for the case where somebody
 * abandons the gateway and comes back wondering what happened.
 */
const HoldCountdown = ({ expiresAt, onExpired }: Props) => {
  const remaining = () => new Date(expiresAt).getTime() - Date.now()
  const [msLeft, setMsLeft] = useState(remaining)

  useEffect(() => {
    const tick = setInterval(() => {
      const left = remaining()
      setMsLeft(left)
      if (left <= 0) {
        clearInterval(tick)
        onExpired?.()
      }
    }, 1000)

    return () => clearInterval(tick)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt])

  if (msLeft <= 0) {
    return (
      <span className='text-danger'>
        Créneau expiré — il est de nouveau disponible à la réservation.
      </span>
    )
  }

  return (
    <span className={msLeft < 2 * 60 * 1000 ? 'text-danger' : 'text-warning'}>
      Créneau retenu encore <strong>{formatCountdown(msLeft)}</strong>
    </span>
  )
}

export default HoldCountdown
