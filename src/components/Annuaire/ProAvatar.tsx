import React, { useState } from 'react'

/*
 * A professional's photo, with initials behind it.
 *
 * The fallback has to survive a broken URL, not just a missing one. Several
 * listings carry an avatar address that no longer resolves, and a plain <img>
 * then renders its alt text — the full name, wrapping out of a 56px badge —
 * rather than the initials. Falling back on `onError` is what makes the badge
 * look the same whether the photo is absent or simply gone.
 */

type Props = {
  photo?: string
  /** Shown when there is no usable photo. */
  initials: string
  alt: string
  className: string
}

const ProAvatar = ({ photo, initials, alt, className }: Props) => {
  const [broken, setBroken] = useState(false)
  const usable = photo && !broken

  return (
    <span className={className}>
      {usable ? (
        <img
          src={photo}
          alt={alt}
          loading='lazy'
          onError={() => setBroken(true)}
        />
      ) : (
        initials
      )}
    </span>
  )
}

export default ProAvatar
