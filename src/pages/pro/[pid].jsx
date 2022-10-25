import Head from 'next/head'
import { useRouter } from 'next/router'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import Layout from 'src/Layouts/Layout'
import AccountWidget from 'src/widgets/AccountWidget'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  const { pid } = router.query
  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
      </Head>
      <h1 style={{ display: 'none' }}>Annuaires Professionnel</h1>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Détails du profile'
      />
      <AccountWidget pClass='pt-10 mb-0' pid={pid} />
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
