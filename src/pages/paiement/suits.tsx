import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuAlertTriangle } from 'react-icons/lu'

import api from '@/api'
import Layout from '@/Layouts/Layout'

/**
 * Where the link in the "your Suits request is accepted" e-mail lands.
 *
 * The link only names the request. The payment is opened here, each time the page
 * is loaded, so a gateway session that has lapsed never leaves a dead link; the
 * amount and term are the ones the team agreed, held by the server.
 */
const Page = () => {
  const router = useRouter()
  const [error, setError] = useState('')

  useEffect(() => {
    if (!router.isReady) return undefined
    const token =
      typeof router.query.token === 'string' ? router.query.token : ''
    if (!token) {
      setError(
        'Ce lien est incomplet. Ouvrez-le depuis le message que nous vous avons envoyé.',
      )
      return undefined
    }
    let cancelled = false
    api
      .startSuitsCheckout(token)
      .then((url) => {
        if (!cancelled) window.location.assign(url)
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(
            caught instanceof Error
              ? caught.message
              : 'Le paiement n’a pas pu être ouvert.',
          )
        }
      })
    return () => {
      cancelled = true
    }
  }, [router.isReady, router.query.token])

  return (
    <>
      <Head>
        <title>Paiement de votre plan Suits | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='bc_page'>
        <div className='bc_card'>
          {error ? (
            <>
              <span className='bc_badge is_warn' aria-hidden='true'>
                <LuAlertTriangle />
              </span>
              <h1>Ce lien ne peut pas être ouvert</h1>
              <p className='bc_lead' role='alert'>
                {error}
              </p>
              <div className='bc_actions'>
                <Link href='/espace-pro'>
                  <a className='bc_btn is_primary'>Accéder à mon espace</a>
                </Link>
              </div>
            </>
          ) : (
            <p className='bc_state'>
              <FaSpinner className='fa-spin' /> &nbsp; Ouverture du paiement
              sécurisé…
            </p>
          )}
        </div>
      </div>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
