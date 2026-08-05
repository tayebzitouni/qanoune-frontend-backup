import Head from 'next/head'
import { useRouter } from 'next/router'
import React from 'react'

import { Creds } from '@/api/models/auth'
import LoginForm from '@/components/LoginForm/LoginForm'
import { useReturnTo, useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

const Page = () => {
  const router = useRouter()
  const { signIn } = useSession()

  // Where the visitor was before they were asked to sign in. A booking sends
  // them here mid-flow and expects to get its slot back.
  const returnTo = useReturnTo('/')

  const login = async ({ email, password }: Creds) => {
    await signIn(email, password)
    router.replace(returnTo)
  }

  return (
    <>
      <Head>
        <title>Connexion</title>
      </Head>
      <LoginForm login={login} />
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
