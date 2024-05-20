import Head from 'next/head'
import { useRouter } from 'next/router'
import React from 'react'

import api from '@/api'
import ResetForm from '@/components/ResetPassword/ResetForm'
import Layout from '@/Layouts/Layout'

const Page = () => {
  const router = useRouter()
  const { token } = router.query
  return (
    <>
      <Head>
        <title>Nouveau mot de passe</title>
      </Head>
      <ResetForm validate={api.validate} token={token as string} />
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
