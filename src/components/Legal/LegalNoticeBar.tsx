import Link from 'next/link'
import React, { useCallback, useEffect, useState } from 'react'

import LegalAPI, { LEGAL_ACCEPTED_EVENT, PendingLegal } from '@/api/legal.api'
import { useSession } from '@/components/session/SessionProvider'

/**
 * A bar above the page for a signed-in person who has a changed legal document
 * to approve. It asks and does not block: they can keep using the site, and it
 * goes away on its own once they have approved each document. The same request
 * is behind the notification and the e-mail the team's change sends.
 */
type Props = {
  /**
   * `site`: a bar above the public pages. `space`: a card inside a space's content
   * area, in the space's own styles — a full-width bar would slide under the
   * fixed sidebar and lose the start of its text.
   */
  variant?: 'site' | 'space'
}

const LegalNoticeBar = ({ variant = 'site' }: Props) => {
  const { session } = useSession()
  const [pending, setPending] = useState<PendingLegal[]>([])

  const load = useCallback(() => {
    LegalAPI.pending()
      .then(setPending)
      // Asking is optional: a failure must never get in the way of the page.
      .catch(() => setPending([]))
  }, [])

  useEffect(() => {
    if (!session) {
      setPending([])
      return undefined
    }
    load()
    window.addEventListener(LEGAL_ACCEPTED_EVENT, load)
    return () => window.removeEventListener(LEGAL_ACCEPTED_EVENT, load)
  }, [session, load])

  if (!session || pending.length === 0) return null

  const space = variant === 'space'

  return (
    <div
      className={
        space
          ? 'mb-5 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-primary-deep'
          : 'lg_notice'
      }
      role='region'
      aria-label='Documents à approuver'
    >
      <span className={space ? 'leading-relaxed' : undefined}>
        {pending.length === 1
          ? 'Un document a été mis à jour : '
          : 'Des documents ont été mis à jour : '}
        {pending.map((item, index) => (
          <React.Fragment key={item.slug}>
            {index > 0 && ', '}
            <Link href={`${item.path}?accepter=1`}>
              <a
                className={
                  space ? 'font-semibold text-primary underline' : undefined
                }
              >
                {item.title}
              </a>
            </Link>
          </React.Fragment>
        ))}
        . Votre approbation est demandée.
      </span>
    </div>
  )
}

export default LegalNoticeBar
