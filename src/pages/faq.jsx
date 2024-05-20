import Head from 'next/head'
import { useRouter } from 'next/router'
import React from 'react'

import Breadcrumb from '@/components/Section/Breadcrumb'
import FaqSection from '@/components/Section/FaqSection'
import Layout from '@/Layouts/Layout'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`
  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>FAQ</title>
        <meta
          name='description'
          content='vous trouverez ci-dessous les réponses aux questions les plus fréquentes'
        />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area big_area'
        title='Vous vous posez des <b>Questions</b> ?'
        description=''
      />
      <FaqSection />
    </>
  )
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
    >
      {page}
    </Layout>
  )
}

export default Page
