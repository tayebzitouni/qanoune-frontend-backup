import Head from 'next/head'
import { useRouter } from 'next/router'

import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'
import ServiceOffer from '@/Layouts/ServiceOffer/ServiceOffer'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`
  const title = 'Qanoune.com: Offre de service'
  const description =
    'Chez Qanoune, tous nos clients sont considérés et profitent de services 100% en ligne de qualité, habituellement trop coûteux.<br/> <b>Des prestations en moyenne 40% moins élevées qu’ailleurs. </br>'
  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>Offre de Service</title>
        <meta property='og:title' content={title} />
        <meta property='twitter:title' content={title} />
        <meta property='og:description' content={description} />
        <meta property='twitter:description' content={description} />
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Les <b>e-services</b> et <b>tarifs</b> Qanoune'
      />
      <ServiceOffer />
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
