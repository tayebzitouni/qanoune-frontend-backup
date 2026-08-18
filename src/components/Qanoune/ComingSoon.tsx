import React, { PropsWithChildren, useEffect, useRef } from 'react'
import { LuClock } from 'react-icons/lu'

import { t } from '@/i18n'

/*
 * Blurs a service that is not open yet and labels it.
 *
 * Blur alone is not enough: the markup underneath still has working links and
 * buttons, so a blurred card would remain clickable by mouse and reachable by
 * keyboard — a visitor could tab into "J'y souscris" for a service that cannot be
 * bought. Three things together prevent that:
 *
 *  - pointer-events: none, for the mouse
 *  - aria-hidden, so a screen reader announces the badge and not the offer
 *  - the `inert` attribute, which is what actually removes the descendants from
 *    the tab order. Set from an effect because React 18 does not know the prop,
 *    and guarded because older browsers do not support it.
 */

type Props = {
  /** Extra classes on the wrapper, for section spacing. */
  className?: string
  /** Overrides the locale once something can supply one; French until then. */
  locale?: string | null
}

const ComingSoon = (props: PropsWithChildren<Props>) => {
  const { children, className, locale } = props
  const veiled = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = veiled.current
    if (!node) return

    // Feature-detected: unsupported browsers keep the other two guards.
    if ('inert' in HTMLElement.prototype) {
      ;(node as unknown as { inert: boolean }).inert = true
    }
  }, [])

  return (
    <div className={className ? `qa_soon ${className}` : 'qa_soon'}>
      <div className='qa_soon_veil' ref={veiled} aria-hidden='true'>
        {children}
      </div>

      <div className='qa_soon_badge'>
        <span className='qa_soon_pill'>
          <LuClock /> {t('coming_soon', locale)}
        </span>
        <p className='qa_soon_note'>{t('coming_soon_note', locale)}</p>
      </div>
    </div>
  )
}

export default ComingSoon
