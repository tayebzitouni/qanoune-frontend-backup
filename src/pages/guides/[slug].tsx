import { GetServerSideProps } from 'next'
import Head from 'next/head'
import React from 'react'

import api from '@/api'
import { Article } from '@/api/models/article'
import { articleCoverUrl } from '@/components/Blog/articleMedia'
import BlogPage from '@/components/Blog/BlogPage'
import Layout from '@/Layouts/Layout'

type Props = {
  article: Article
  url: string
}

const Page = ({ article, url }: Props) => {
  const { subtitle, title, author, publishedAt, tags } = article
  const authorName = `${author.firstName} ${author.lastName}`
  const image = articleCoverUrl(article)

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name='description' content={subtitle} />
        <meta property='og:title' content={title} key='ogTitle' />
        <meta name='twitter:title' content={title} key='twTitle' />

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

        <meta property='og:image' content={image} key='ogImage' />
        <meta name='twitter:image' content={image} key='twImage' />

        <meta property='article:author' content={authorName} />
        <meta name='author' content={authorName} />

        <meta property='article:published_time' content={publishedAt} />
        <meta
          name='keywords'
          content={tags.map((x) => x.displayName).join(',')}
        />
        <meta
          property='article:tag'
          content={tags.map((x) => x.displayName).join(',')}
        />

        <meta name='twitter:card' content='summary_large_image' />
      </Head>

      <BlogPage blog={article} url={url} />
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

export const getServerSideProps: GetServerSideProps = async ({
  params,
  resolvedUrl,
}) => {
  const { slug } = params
  try {
    const article = await api.getArticle(slug as string)
    const url = `${process.env.NEXT_PUBLIC_HOSTNAME}${resolvedUrl}`
    return {
      props: { article, url }, // will be passed to the page component as props
    }
  } catch (error) {
    return { notFound: true }
  }
}

export default Page
