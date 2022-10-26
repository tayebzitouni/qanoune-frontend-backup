import Head from 'next/head'
import { useRouter } from 'next/router'
import Layout from 'src/Layouts/Layout'
import BlogArticleWidget from 'src/widgets/BlogArticleWidget'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  const { slug } = router.query
  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
      </Head>
      <h1 style={{ display: 'none' }}>Annuaires Professionnel</h1>
      <BlogArticleWidget pClass='pt-10 mb-0' slug={slug} />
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
