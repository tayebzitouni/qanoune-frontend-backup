import Head from 'next/head'
import Layout from 'src/Layouts/Layout'

import SectionAction from 'src/components/Section/SectionAction'
import AdvantagesSection from 'src/components/Service/AdvantagesSection'

import { useRouter } from 'next/router'
import SectionPresentation from 'src/components/Section/SectionPresentation'
import Testimonial from 'src/components/Testimonial/Testimonial'
import HomeBannerWidget from 'src/widgets/HomeBannerWidget'
import HomeBlogWidget from 'src/widgets/HomeBlogWidget'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  return (
    <>
      <Head>
        <meta property='og:locale' content='fr_FR' />
        <meta property='og:type' content='website' />
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>Qanoune.com</title>
        <meta property='og:title' content='Qanoune.com' />
        <meta property='twitter:title' content='Qanoune.com' />
      </Head>
      <HomeBannerWidget />
      <AdvantagesSection />
      <SectionPresentation />
      <Testimonial />
      <SectionAction />
      <HomeBlogWidget />
    </>
  )
}

Page.getLayout = (page) => {
  return (
    <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
      {page}
    </Layout>
  )
}

export default Page
