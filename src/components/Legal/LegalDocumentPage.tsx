import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { LuAlertTriangle, LuCheck } from 'react-icons/lu'

import { BookingError } from '@/api/booking.api'
import LegalAPI, { LegalDocument } from '@/api/legal.api'
import { useSession } from '@/components/session/SessionProvider'
import { openCookiePreferences } from '@/lib/cookies'

import { LEGAL_RELATED } from './links'

/** "Conditions Générales d'Utilisation" → ["Conditions", "Générales d'Utilisation"]. */
export const splitTitle = (title: string): [string, string] => {
  const words = title.trim().split(/\s+/)
  if (words.length < 2) return ['', title]
  const cut = words.length >= 4 ? 2 : 1
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')]
}

const formatDate = (iso: string): string => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
}

/**
 * One legal page, drawn from what the team published.
 *
 * Links inside the text stay in the app (no full reload for /cgv), and the
 * "Gérer les cookies" anchor opens the cookie panel. A signed-in person who
 * still has to approve this document sees the approval box above it.
 */
const LegalDocumentPage = ({
  doc,
  others = [],
}: {
  doc: LegalDocument | null
  others?: { href: string; label: string }[]
}) => {
  const router = useRouter()
  const { session } = useSession()
  const [needsApproval, setNeedsApproval] = useState(false)
  const [approving, setApproving] = useState(false)
  const [approved, setApproved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!session || !doc?.requiresAcceptance) {
      setNeedsApproval(false)
      return undefined
    }
    let cancelled = false
    LegalAPI.pending()
      .then((pending) => {
        if (!cancelled) {
          setNeedsApproval(pending.some((item) => item.slug === doc.slug))
        }
      })
      .catch(() => {
        // Not being able to ask must never hide the text itself.
        if (!cancelled) setNeedsApproval(false)
      })
    return () => {
      cancelled = true
    }
  }, [session, doc?.slug, doc?.requiresAcceptance])

  const approve = async () => {
    if (!doc) return
    setApproving(true)
    setError(null)
    try {
      await LegalAPI.accept(doc.slug)
      setNeedsApproval(false)
      setApproved(true)
    } catch (e) {
      setError((e as BookingError).message)
    } finally {
      setApproving(false)
    }
  }

  const onContentClick = (event: React.MouseEvent<HTMLElement>) => {
    const anchor = (event.target as HTMLElement).closest('a')
    const href = anchor?.getAttribute('href')
    if (!anchor || !href) return
    if (href === '#cookie-preferences') {
      event.preventDefault()
      openCookiePreferences()
    } else if (href.startsWith('/') && !href.startsWith('//')) {
      event.preventDefault()
      router.push(href)
    }
  }

  const [before, highlight] = splitTitle(doc?.title ?? 'Document juridique')

  return (
    <>
      <Head>
        <title>{`${doc?.title ?? 'Document juridique'} | Qanoune`}</title>
        {doc && <meta name='robots' content='index,follow' />}
      </Head>

      <div className='lg_page'>
        <section className='lg_hero'>
          <div className='lg_hero_inner'>
            <h1>
              {before && <>{before} </>}
              <span className='qa_highlight'>
                <span>{highlight}</span>
              </span>
            </h1>
            {doc && (
              <p className='lg_hero_lead'>
                Version {doc.version} — dernière mise à jour le{' '}
                {formatDate(doc.publishedAt)}
              </p>
            )}
          </div>
        </section>

        <article className='lg_article'>
          {!doc && (
            <p className='lg_alert'>
              <LuAlertTriangle /> Ce document n’a pas pu être chargé. Réessayez
              dans un instant ou écrivez-nous à contact@qanoune.com.
            </p>
          )}

          {doc && needsApproval && (
            <div className='lg_approve' role='region' aria-label='Approbation'>
              <p>
                <strong>Ce document a été mis à jour.</strong> Merci de le lire
                puis de confirmer que vous acceptez la version {doc.version}.
              </p>
              <button
                type='button'
                className='qa_btn is_primary'
                onClick={approve}
                disabled={approving}
              >
                <LuCheck />{' '}
                {approving ? 'Enregistrement…' : 'J’ai lu et j’accepte'}
              </button>
              {error && <p className='lg_error'>{error}</p>}
            </div>
          )}

          {approved && (
            <p className='lg_ok' role='status'>
              <LuCheck /> Merci : votre approbation est enregistrée.
            </p>
          )}

          {doc && (
            <div
              className='lg_content'
              onClick={onContentClick}
              dangerouslySetInnerHTML={{ __html: doc.content }}
            />
          )}

          <nav className='lg_related' aria-label='Documents légaux'>
            {[...LEGAL_RELATED, ...others].map((item) => (
              <Link key={item.href} href={item.href}>
                <a>{item.label}</a>
              </Link>
            ))}
          </nav>
        </article>
      </div>
    </>
  )
}

export default LegalDocumentPage
