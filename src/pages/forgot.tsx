import Head from 'next/head'
import React from 'react'

import api from '@/api'
import ForgotForm from '@/components/ForgotForm/ForgotForm'
import Layout from '@/Layouts/Layout'

const Page = () => {
  return (
    <>
      <Head>
        <title>Mot de passe oublié</title>
      </Head>
      <ForgotForm
        requestReset={api.requestReset}
        resetWithCode={api.resetPasswordWithCode}
      />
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
