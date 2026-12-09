import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'

import AccountAPI, { AccountError } from '@/api/account.api'
import EmailCodeForm from '@/components/Registration/EmailCodeForm'
import { homeAfterAuth } from '@/components/session/audience'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

const RESEND_SECONDS = 60

/**
 * Confirmez votre e-mail.
 *
 * Where a sign-up that has not proved its address ends up, whatever door it came
 * through (it signed in again, opened a space, came back half-way): the account
 * opens nothing until the six-digit code is typed here. Once it is, the account
 * opens and the person goes on to their space.
 */
const Page = () => {
  const router = useRouter()
  const { session, pending, loading, refresh, signOut } = useSession()
  const [wait, setWait] = useState(0)
  const [note, setNote] = useState('')

  // Nothing to confirm: a confirmed account goes to its space (or payment if
  // unpaid), a visitor signs in.
  useEffect(() => {
    if (loading || pending) return
    if (session) {
      router.replace(homeAfterAuth(session))
    } else {
      router.replace(signInHref('/mon-espace'))
    }
  }, [loading, pending, session, router])

  useEffect(() => {
    if (wait <= 0) return undefined
    const timer = window.setTimeout(() => setWait((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [wait])

  // The link in the e-mail may be opened on another device: ask again now and then.
  useEffect(() => {
    if (!pending) return undefined
    const timer = window.setInterval(() => {
      refresh()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [pending, refresh])

  const resend = async () => {
    if (wait > 0) return
    setNote('')
    try {
      await AccountAPI.sendEmailConfirmation()
      setNote('Un nouveau code vient d’être envoyé.')
      setWait(RESEND_SECONDS)
    } catch (caught) {
      setNote(
        caught instanceof AccountError
          ? caught.message
          : 'Le message n’a pas pu être renvoyé.',
      )
    }
  }

  if (loading || !pending) {
    return (
      <section className='sign_in_area sec_pad'>
        <div className='container'>
          <p className='f_p f_400 text-center'>
            <FaSpinner className='fa-spin' /> Chargement…
          </p>
        </div>
      </section>
    )
  }

  return (
    <>
      <Head>
        <title>Confirmez votre e-mail | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>
      <section className='sign_in_area sec_pad'>
        <div className='container'>
          <div className='sign_info gs_scope col-lg-6 m-auto'>
            <h2 className='f_p f_600 t_color3 gs_title'>
              Confirmez votre adresse e-mail
            </h2>
            <p className='f_p f_400'>
              Votre compte ne s’ouvre qu’une fois votre adresse confirmée. Nous
              avons envoyé un code à 6 chiffres à{' '}
              <strong>{pending.email}</strong> : saisissez-le ci-dessous, ou
              cliquez sur le lien du message.
            </p>
            <EmailCodeForm
              onConfirmed={() => {
                router.replace(
                  homeAfterAuth({
                    accountType: pending.accountType,
                    registrationPending: pending.registrationPending,
                  }),
                )
              }}
            />
            {note && <p className='mt-3'>{note}</p>}
            <div className='d-flex flex-wrap mt-3' style={{ gap: 12 }}>
              <button
                type='button'
                className='btn btn_default'
                onClick={resend}
                disabled={wait > 0}
              >
                {wait > 0 ? `Renvoyer le code (${wait} s)` : 'Renvoyer le code'}
              </button>
              <button
                type='button'
                className='btn btn_default'
                onClick={async () => {
                  await signOut()
                  router.replace('/')
                }}
              >
                Ce n’est pas mon adresse
              </button>
            </div>
            <p className='mt-4 mb-0'>
              <Link href='/'>
                <a>Retour au site</a>
              </Link>
            </p>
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
