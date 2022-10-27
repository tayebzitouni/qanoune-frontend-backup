import Head from 'next/head'
import Layout from 'src/Layouts/Layout'
import BlogSingle from 'src/components/Blog/BlogSingle'
import { getBlog } from 'src/stores/blog/services'

const Page = ({ blog, url }) => {
  return (
    <>
      <Head>
        <title>{blog.title || 'Guides juridiques'}</title>
        <meta property='og:title' content={blog.title} key='ogDescription' />
        <meta property='og:type' content='article' />
        <meta property='article:section' content='Guide Juridique' />
        <meta property='og:url' content={url} key='ogUrl' />
        <meta
          property='og:description'
          content={blog.subtitle || 'Guides juridiques'}
          key='ogDescription'
        />

        <meta property='og:image' content={blog.imageUrl} key='ogImage' />
        <meta
          property='article:author'
          content={blog.user?.account?.lastName || 'Service de rédaction'}
        />
        <meta
          property='article:published_time'
          content={blog.updatedAt || blog.createdAt}
        />
        <meta name='keywords' content={blog.tags.map((x) => x.displayName)} />
      </Head>
      <h1 style={{ display: 'none' }}>Annuaires Professionnel</h1>
      <BlogSingle pClass='pt-10 mb-0' blog={blog} url={url} />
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

export async function getServerSideProps({ req, params, resolvedUrl }) {
  console.log(req)
  const { id } = params
  const response = await getBlog(id)
  const blog = response.data
  const url = `${process.env.NEXT_PUBLIC_HOST}${resolvedUrl}`
  return {
    props: { blog, url }, // will be passed to the page component as props
  }
}

export default Page
