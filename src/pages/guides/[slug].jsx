import Head from 'next/head'
import Layout from 'src/Layouts/Layout'
import BlogSingle from 'src/components/Blog/BlogSingle'
import { getBlog } from 'src/stores/blog/services'

const Page = ({ blog, url }) => {
  const subtitle = blog.subtitle.trim() || 'Guides juridiques'
  const author = `${blog.user.account.firstName} ${blog.user.account.lastName}`
  return (
    <>
      <Head>
        <title>{blog.title}</title>
        <meta name='description' content={subtitle} />
        <meta property='og:title' content={blog.title} key='ogTitle' />
        <meta name='twitter:title' content={blog.title} key='twTitle' />

        <meta property='og:type' content='article' />
        <meta property='article:section' content='Guide Juridique' />

        <meta property='og:url' content={url} key='ogUrl' />
        <meta property='twitter:url' content={url} key='twUrl' />

        <meta
          property='og:description'
          content={subtitle}
          key='ogDescription'
        />
        <meta
          name='twitter:description'
          content={subtitle.trim()}
          key='twDescription'
        />

        <meta property='og:image' content={blog.imageUrl} key='ogImage' />
        <meta name='twitter:image' content={blog.imageUrl} key='twImage' />

        <meta property='article:author' content={author} />
        <meta name='author' content={author} />

        <meta
          property='article:published_time'
          content={blog.updatedAt || blog.createdAt}
        />
        <meta name='keywords' content={blog.tags.map((x) => x.displayName)} />
        <meta
          property='article:tag'
          content={blog.tags.map((x) => x.displayName)}
        />

        <meta name='twitter:card' content='summary_large_image' />
      </Head>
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
  const { slug } = params
  const response = await getBlog(slug)
  const blog = response.data
  const url = `${process.env.NEXT_PUBLIC_HOST}${resolvedUrl}`
  return {
    props: { blog, url }, // will be passed to the page component as props
  }
}

export default Page
