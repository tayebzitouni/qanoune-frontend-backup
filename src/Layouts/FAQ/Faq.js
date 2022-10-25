import React from 'react'
import CustomNavbar from 'src/components/UI/CustomNavbar'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import FaqSection from 'src/components/Section/FaqSection'
import Footer from 'src/components/Footer/Footer'
import Head from 'next/head'

const Faq = () => {
  return (
    <div className='body_wrapper'>
      <Head>
        <title>FAQ</title>
        <meta
          name='description'
          content='vous trouverez ci-dessous les réponses aux questions les plus fréquentes'
        />
      </Head>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area big_area'
        title='Vous vous posez des <b>Questions</b> ?'
        description=''
      />
      <FaqSection />
      <Footer />
    </div>
  )
}
export default Faq
