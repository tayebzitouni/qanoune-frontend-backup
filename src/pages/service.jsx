import Head from 'next/head'
import { useRouter } from 'next/router'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import MainServiceSection from 'src/components/Service/MainServices'
import Layout from 'src/Layouts/Layout'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>E-Services</title>
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area big_area'
        title='E-<b>services</b>'
      />
      <MainServiceSection />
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
