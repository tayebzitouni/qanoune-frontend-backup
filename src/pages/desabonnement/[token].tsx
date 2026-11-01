import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { LuAlertTriangle, LuCheck } from 'react-icons/lu'

import UnsubscribeAPI, { UnsubscribeState } from '@/api/unsubscribe.api'

/**
 * Where the unsubscribe link of a campaign e-mail lands. Nothing happens on
 * arrival (mail scanners open links): the person confirms, and can change their
 * mind. Only information e-mails stop; the important ones never do.
 */
const Page = () => {
  const router = useRouter()
  const token = String(router.query.token ?? '')
  const [state, setState] = useState<UnsubscribeState | null>(null)
  const [invalid, setInvalid] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<'out' | 'in' | null>(null)

  useEffect(() => {
    if (!token) return
    UnsubscribeAPI.info(token)
      .then(setState)
      .catch(() => setInvalid(true))
  }, [token])

  const act = async (kind: 'out' | 'in') => {
    setBusy(true)
    try {
      const next =
        kind === 'out'
          ? await UnsubscribeAPI.confirm(token)
          : await UnsubscribeAPI.resubscribe(token)
      setState(next)
      setDone(kind)
    } catch {
      setInvalid(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Head>
        <title>Se désabonner | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>
      <div className='lg_page'>
        <section className='lg_hero'>
          <div className='lg_hero_inner'>
            <h1>
              Vos e-mails{' '}
              <span className='qa_highlight'>
                <span>Qanoune</span>
              </span>
            </h1>
          </div>
        </section>
        <article className='lg_article' style={{ textAlign: 'center' }}>
          {invalid && (
            <p className='lg_alert'>
              <LuAlertTriangle /> Ce lien n’est plus valable. Écrivez-nous à
              contact@qanoune.com si vous souhaitez ne plus recevoir nos
              messages.
            </p>
          )}

          {!invalid && !state && <p>Chargement…</p>}

          {state && !state.optedOut && (
            <>
              <p>
                L’adresse <strong>{state.email}</strong> ne recevra plus les
                e-mails d’information de Qanoune (nouveautés, actualités,
                offres).
              </p>
              <p>
                Vous continuerez à recevoir les messages importants :
                rendez-vous, paiements et reçus, sécurité de votre compte.
              </p>
              <button
                type='button'
                className='qa_btn is_primary'
                disabled={busy}
                onClick={() => act('out')}
              >
                {busy ? 'Un instant…' : 'Confirmer le désabonnement'}
              </button>
            </>
          )}

          {state && state.optedOut && (
            <>
              <p className='lg_ok' role='status'>
                <LuCheck />{' '}
                {done === 'out'
                  ? 'C’est fait.'
                  : 'Cette adresse est déjà désabonnée.'}
              </p>
              <p>
                <strong>{state.email}</strong> ne recevra plus les e-mails
                d’information. Les messages importants (rendez-vous, paiements,
                sécurité) continuent d’arriver.
              </p>
              <p>Vous avez changé d’avis ?</p>
              <button
                type='button'
                className='qa_btn'
                disabled={busy}
                onClick={() => act('in')}
              >
                {busy ? 'Un instant…' : 'Me réabonner'}
              </button>
            </>
          )}

          {done === 'in' && state && !state.optedOut && (
            <p className='lg_ok' role='status'>
              <LuCheck /> Vous êtes de nouveau abonné(e).
            </p>
          )}

          <p style={{ marginTop: 32 }}>
            <Link href='/'>
              <a>Retour au site</a>
            </Link>
          </p>
        </article>
      </div>
    </>
  )
}

export default Page
