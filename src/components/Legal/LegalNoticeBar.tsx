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
const LegalNoticeBar = () => {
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

  return (
    <div className='lg_notice' role='region' aria-label='Documents à approuver'>
      <span>
        {pending.length === 1
          ? 'Un document a été mis à jour : '
          : 'Des documents ont été mis à jour : '}
        {pending.map((item, index) => (
          <React.Fragment key={item.slug}>
            {index > 0 && ', '}
            <Link href={`${item.path}?accepter=1`}>
              <a>{item.title}</a>
            </Link>
          </React.Fragment>
        ))}
        . Votre approbation est demandée.
      </span>
    </div>
  )
}

export default LegalNoticeBar
