import Head from 'next/head'
import React from 'react'

import api from '@/api'
import LoginForm from '@/components/LoginForm/LoginForm'
import Layout from '@/Layouts/Layout'

const Page = () => {
  return (
    <>
      <Head>
        <title>Connexion</title>
      </Head>
      <LoginForm login={api.login} />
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
