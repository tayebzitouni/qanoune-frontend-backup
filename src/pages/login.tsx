import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { FaSpinner } from 'react-icons/fa'

import { Creds } from '@/api/models/auth'
import LoginForm from '@/components/LoginForm/LoginForm'
import { useReturnTo, useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

const Page = () => {
  const router = useRouter()
  const { signIn, session, loading } = useSession()

  // Where the visitor was before they were asked to sign in. A booking sends
  // them here mid-flow and expects to get its slot back.
  const returnTo = useReturnTo('/')

  const signedIn = !loading && Boolean(session)

  /*
   * Someone who is already signed in should not be asked to sign in again.
   *
   * The session lives in an httpOnly cookie, so the page cannot know about it
   * until /api/session/me answers on the client — which is why this is an
   * effect and not a redirect in getServerSideProps. `replace` rather than
   * `push` so that Back does not walk straight into the same bounce.
   */
  useEffect(() => {
    if (signedIn) router.replace(returnTo)
  }, [signedIn, returnTo, router])

  const login = async ({ email, password }: Creds) => {
    await signIn(email, password)
    router.replace(returnTo)
  }

  return (
    <>
      <Head>
        <title>Connexion</title>
      </Head>
      {/*
        The form waits for the session probe. Holding it back for that one
        round trip is the point: rendering it first is what showed a signed-in
        visitor a login form.
      */}
      {loading || signedIn ? (
        <section className='sign_in_area sec_pad'>
          <div className='container'>
            <p className='f_p f_400 text-center'>
              <FaSpinner /> Chargement…
            </p>
          </div>
        </section>
      ) : (
        <LoginForm login={login} />
      )}
    </>
  )
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
      bgClass='blue_background'
    >
      {page}
    </Layout>
  )
}

export default Page
