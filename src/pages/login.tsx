import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'

import { Creds } from '@/api/models/auth'
import { clientSignupHref } from '@/components/Annuaire/messaging'
import LoginForm from '@/components/LoginForm/LoginForm'
import {
  audienceOfPath,
  noAccountMessage,
  otherEntry,
  spaceOf,
  wrongSpaceMessage,
} from '@/components/session/audience'
import { useReturnTo, useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

const Page = () => {
  const router = useRouter()
  const { signIn, signOut, session, loading } = useSession()

  // Where the visitor was before they were asked to sign in. A booking sends
  // them here mid-flow and expects to get its slot back. Empty when they came
  // to the login page directly: they then land in the space of their account.
  const returnTo = useReturnTo('')

  // "Mon espace" and "Espace cabinet" each send people here with their own
  // space as the destination, which is how the page knows which door this is.
  const audience = audienceOfPath(returnTo)

  // True from the moment the form is submitted until it has decided where the
  // person goes. The session is set before the account type is checked, so
  // without this the page would flash the "wrong space" card, or unmount the
  // form and lose the message it was about to show.
  const [handling, setHandling] = useState(false)
  const [refusal, setRefusal] = useState('')

  const signedIn = !loading && Boolean(session)
  const wrongSpace =
    signedIn && !handling
      ? wrongSpaceMessage(audience, session?.accountType)
      : null

  const destination = (accountType?: string) => {
    if ((accountType ?? '').toUpperCase() === 'ADMIN') return '/admin'
    // Where they were headed, deep link included. A space is only ever the
    // destination of the account type it is meant for: callers have already
    // refused a mismatch.
    if (returnTo) return returnTo
    return spaceOf(accountType)
  }

  /*
   * Someone who is already signed in should not be asked to sign in again.
   *
   * The session lives in an httpOnly cookie, so the page cannot know about it
   * until /api/session/me answers on the client — which is why this is an
   * effect and not a redirect in getServerSideProps. `replace` rather than
   * `push` so that Back does not walk straight into the same bounce. Someone
   * signed in with the wrong kind of account is told so instead of being sent
   * to a space that is not theirs.
   */
  useEffect(() => {
    if (signedIn && !wrongSpace && !handling) {
      const target = destination(session?.accountType)
      if (target === '/admin') window.location.assign('/admin')
      else router.replace(target)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn, wrongSpace, handling, returnTo, router])

  const [switching, setSwitching] = useState(false)

  const login = async ({ email, password }: Creds) => {
    setHandling(true)
    setRefusal('')
    try {
      const fresh = await signIn(email, password)

      const wrong = noAccountMessage(audience, fresh.accountType)
      if (wrong) {
        // The password was right, the door was wrong: do not leave a session
        // behind that the next page would have to bounce.
        await signOut()
        setRefusal(wrong)
        setHandling(false)
        return
      }

      const target = destination(fresh.accountType)
      if (target === '/admin') window.location.assign('/admin')
      else router.replace(target)
    } catch (error) {
      setHandling(false)
      throw error
    }
  }

  const signOutAndStay = async () => {
    setSwitching(true)
    await signOut()
    setSwitching(false)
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
      {loading || (signedIn && !wrongSpace && !handling) ? (
        <section className='sign_in_area sec_pad'>
          <div className='container'>
            <p className='f_p f_400 text-center'>
              <FaSpinner /> Chargement…
            </p>
          </div>
        </section>
      ) : wrongSpace && audience ? (
        <section className='sign_in_area sec_pad'>
          <div className='container'>
            <div className='sign_info col-lg-7 m-auto'>
              <div className='alert alert-warning' role='alert'>
                {wrongSpace}
              </div>
              <div className='d-flex flex-wrap'>
                <Link href={otherEntry(audience).href}>
                  <a className='btn_three mr-3 mb-2'>
                    {otherEntry(audience).label}
                  </a>
                </Link>
                <button
                  type='button'
                  className='btn_three mb-2'
                  onClick={signOutAndStay}
                  disabled={switching}
                >
                  Me déconnecter
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <LoginForm
          login={login}
          audience={audience}
          notice={refusal}
          // Writing to a cabinet needs an account: offer to open one.
          signupHref={
            returnTo.startsWith('/message/')
              ? clientSignupHref(returnTo)
              : undefined
          }
        />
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
