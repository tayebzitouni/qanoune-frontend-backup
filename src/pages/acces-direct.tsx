import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useRef, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'

import Layout from '@/Layouts/Layout'

type State = { kind: 'working' } | { kind: 'failed'; message: string }

/** Only a path of this site: never an address someone could have put in the link. */
const safeNext = (raw: unknown): string =>
  typeof raw === 'string' && /^\/(?!\/)/.test(raw) ? raw : '/mon-espace'

const EXPIRED =
  'Ce lien n’est plus valable : il ne fonctionne qu’une seule fois et pendant 48 heures. Connectez-vous avec votre adresse e-mail et votre mot de passe.'

/**
 * Where the button of the subscription e-mail lands.
 *
 * The link signs the person in once, with nothing to type. It is spent by a POST
 * made from here, not by opening the page: a mail scanner that only fetches the
 * address does not use it up.
 */
const Page = () => {
  const router = useRouter()
  const [state, setState] = useState<State>({ kind: 'working' })
  const started = useRef(false)

  const userId = typeof router.query.u === 'string' ? router.query.u : ''
  const token = typeof router.query.t === 'string' ? router.query.t : ''
  const next = safeNext(router.query.next)

  useEffect(() => {
    if (!router.isReady || started.current) return
    started.current = true
    if (!userId || !token) {
      setState({ kind: 'failed', message: EXPIRED })
      return
    }
    fetch('/api/session/link', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ userId, token }),
    })
      .then(async (res) => {
        if (res.ok) {
          // A full load, so the new session cookie is what the space reads.
          window.location.replace(next)
          return
        }
        let message = EXPIRED
        try {
          const body = await res.json()
          const raw = typeof body === 'string' ? body : body?.message
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : null
          if (parsed?.fr) message = parsed.fr
        } catch {
          // The default sentence says it.
        }
        setState({ kind: 'failed', message })
      })
      .catch(() => setState({ kind: 'failed', message: EXPIRED }))
  }, [router.isReady, userId, token, next])

  return (
    <>
      <Head>
        <title>Connexion à mon espace | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>
      <section className='sign_in_area sec_pad'>
        <div className='container'>
          <div className='sign_info col-lg-6 m-auto text-center'>
            {state.kind === 'working' ? (
              <p className='f_p f_400 mb-0'>
                <FaSpinner className='fa-spin' /> Connexion à votre espace…
              </p>
            ) : (
              <>
                <h2 className='f_p f_600 f_size_24 t_color3 mb_30'>
                  Ce lien a déjà été utilisé
                </h2>
                <p className='f_p f_400'>{state.message}</p>
                <Link href={`/login?next=${encodeURIComponent(next)}`}>
                  <a className='btn_three'>Me connecter</a>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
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
