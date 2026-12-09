import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuCheck, LuX } from 'react-icons/lu'

import AccountAPI, { AccountError } from '@/api/account.api'
import { homeAfterAuth, spaceOf } from '@/components/session/audience'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

type State = 'checking' | 'done' | 'failed' | 'missing'

/** A message from the server, ended with a full stop so a sentence can follow it. */
const sentence = (text: string): string =>
  /[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`

/**
 * Where the link in the confirmation message lands.
 *
 * It confirms the address and then takes the person to their space: straight in
 * when this browser is already signed in, through the sign-in page otherwise —
 * the link is often opened on another device than the one that signed up.
 */
const Page = () => {
  const router = useRouter()
  const { session, loading } = useSession()
  const [state, setState] = useState<State>('checking')
  const [message, setMessage] = useState('')
  const [accountType, setAccountType] = useState<string | null>(null)

  const token = typeof router.query.token === 'string' ? router.query.token : ''

  useEffect(() => {
    if (!router.isReady) return undefined
    if (!token) {
      setState('missing')
      return undefined
    }
    let cancelled = false
    AccountAPI.confirmEmail(token)
      .then((result) => {
        if (cancelled) return
        setAccountType(result.accountType)
        setState('done')
      })
      .catch((error) => {
        if (cancelled) return
        setMessage(error instanceof AccountError ? error.message : '')
        setState('failed')
      })
    return () => {
      cancelled = true
    }
  }, [router.isReady, token])

  // Paid → space; unpaid offer → payment resume. Unsigned → login toward that.
  const spacePath = session
    ? homeAfterAuth(session)
    : spaceOf(accountType ?? 'CLIENT')
  const goTo = session ? spacePath : signInHref(spacePath)

  // Signed in here already: no need to ask them to click.
  useEffect(() => {
    if (state !== 'done' || loading || !session) return undefined
    const timer = window.setTimeout(() => router.push(spacePath), 1500)
    return () => window.clearTimeout(timer)
  }, [state, loading, session, router, spacePath])

  return (
    <>
      <Head>
        <title>Confirmation de votre adresse e-mail | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='ob_page'>
        <section className='ob_hero'>
          <div className='ob_hero_inner'>
            <h1>
              Confirmation de votre{' '}
              <span className='ob_hl'>adresse e-mail</span>
            </h1>
          </div>
        </section>

        <div className='co_wrap'>
          <div className='ob_card co_panel co_wait' aria-live='polite'>
            {state === 'checking' && (
              <>
                <div className='co_wait_icon'>
                  <FaSpinner className='fa-spin' />
                </div>
                <p>Un instant, nous vérifions votre lien…</p>
              </>
            )}

            {state === 'done' && (
              <>
                <div className='co_wait_icon is_ok'>
                  <LuCheck />
                </div>
                <h2 className='co_h'>Adresse confirmée</h2>
                <p>
                  Merci ! Votre adresse e-mail est confirmée
                  {session && !loading
                    ? ' : nous vous conduisons à votre espace.'
                    : '. Connectez-vous pour accéder à votre espace.'}
                </p>
                <div className='co_wait_actions'>
                  <Link href={goTo}>
                    <a className='ob_btn is_cta'>Accéder à mon espace</a>
                  </Link>
                </div>
              </>
            )}

            {(state === 'failed' || state === 'missing') && (
              <>
                <div className='co_wait_icon'>
                  <LuX />
                </div>
                <h2 className='co_h'>Ce lien n’est plus valable</h2>
                <p>
                  {state === 'missing'
                    ? 'Le lien est incomplet.'
                    : sentence(
                        message || 'Le lien a expiré ou a déjà été remplacé.',
                      )}{' '}
                  Connectez-vous à votre espace : nous pourrons vous renvoyer un
                  message de confirmation.
                </p>
                <div className='co_wait_actions'>
                  <Link href='/inscription/profil?etape=email'>
                    <a className='ob_btn is_primary'>Renvoyer un message</a>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

Page.getLayout = (page) => (
  <Layout
    slogo='sticky_logo'
    mClass='menu_four'
    nClass='w_menu ml-auto mr-auto'
    bgClass='blue_background'
  >
    {page}
  </Layout>
)

export default Page
