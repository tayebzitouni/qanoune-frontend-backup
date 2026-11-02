import React, { useEffect, useRef, useState } from 'react'

type Props = {
  src: string
  className?: string
  /** What to show when the picture cannot load; without one, the picture is hidden. */
  fallback?: string
}

/**
 * The picture on a card, never left broken.
 *
 * A cover the team uploaded can disappear (an old address, a deleted file). When
 * the picture fails, it is replaced by the neutral one, or hidden when there is
 * none. The failure is also checked once the card is on the page: an error that
 * happens while the page is still loading is over before React listens for it,
 * and would leave the broken-image icon.
 */
const CoverImage = ({ src, className, fallback }: Props) => {
  const ref = useRef<HTMLImageElement>(null)
  const [hidden, setHidden] = useState(false)

  const failed = () => {
    const img = ref.current
    if (fallback && img && !img.src.endsWith(fallback)) {
      img.src = fallback
      return
    }
    setHidden(true)
  }

  useEffect(() => {
    setHidden(false)
    const img = ref.current
    if (img && img.complete && img.naturalWidth === 0) failed()
    // Runs when the address changes: `failed` only reads the current props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  if (hidden) return null

  return (
    <img
      ref={ref}
      className={className}
      src={src}
      alt=''
      loading='lazy'
      onError={failed}
    />
  )
}

export default CoverImage
