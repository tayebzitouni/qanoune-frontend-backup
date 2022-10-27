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
  const basePath = process.env.NEXT_PUBLIC_HOST
  const imgPath = `${basePath}/img/logo_preview_h3eywm.png`
  return (
    <>
      <Head>
        <meta property='og:type' content='website' />
        <title>Qanoune.com</title>
        <meta property='og:title' content='Qanoune.com' />
        <meta property='og:image' content={imgPath} key='ogImage' />
        <meta property='twitter:card' content='summary_large_image' />
        <meta
          property='og:description'
          content='Une Legaltech de mise en relation avec les professionnels du droit et du chiffre de la zone Europe-Maghreb. Jamais la recherche d’avocat, d’huissier, notaire, expert-comptable, n’a été plus facile. Consultez des experts dans leurs domaines.'
          key='ogDescription'
        />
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
