import Head from 'next/head'
import { GetServerSideProps } from 'next/types'

import api from '@/api'
import AppContext from '@/api/enums/app.context'
import { Article, ArticleSearch } from '@/api/models/article'
import { Category } from '@/api/models/category'
import { FlatCountry } from '@/api/models/common'
import { ListResponse, Pager } from '@/api/models/filters'
import { Tag } from '@/api/models/tag'
import BlogCategories from '@/components/Blog/BlogCategories'
import BlogItem from '@/components/Blog/BlogItem'
import BlogRecentPosts from '@/components/Blog/BlogRecentPosts'
import BlogSearch from '@/components/Blog/BlogSearch'
import BlogTagCloud from '@/components/Blog/BlogTagCloud'
import ListPager from '@/components/Footer/ListPager'
import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'

type Props = {
  results: ListResponse<Article>
  countries: FlatCountry[]
  categories: Category[]
  tags: Tag[]
  url: string
}

const Page = (props: Props) => {
  const { results, countries, categories, tags, url } = props
  const { items: articles, count } = results
  return (
    <>
      <Head>
        <meta property='twitter:url' content={url} />
        <meta property='og:url' content={url} />
        <title>Guides Juridique</title>
        <meta property='article:section' content='Guide Juridique' />
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Guides <b>juridiques</b>'
      />
      <section className='blog_area_two sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-12'>
              <h5 className='blog_subtitle text-center'>
                Parce que{' '}
                <b>« La loi ne protège pas ceux qui l&apos;ignorent »</b> et que{' '}
                <b>« nul n&apos;est censé ignorer la loi »</b>
              </h5>
              <div className='mtb-50'>
                <p className='f_400 f_size_18 mb-0 text-left'>
                  Qanoune met à disposition régulièrement des guides juridiques,
                  permettant d&apos;informer sur les procédures juridiques
                  applicables dans les différentes juridictions françaises,
                  algériennes, marocaines, et tunisiennes. Et ce, de manière
                  simple et interactive.
                </p>
                <br />
                <span className='f_300  text-left text-orange'>*</span> Les
                lecteurs peuvent échanger leurs expériences, ou poser leurs
                questions directement aux Experts rédacteurs du guide si besoin
                d&apos;avantages d&apos;éclairage !
              </div>
            </div>
            <div className='col-lg-8'>
              <div className='row'>
                {articles ? (
                  articles.map((blog, index) => (
                    <BlogItem
                      key={index}
                      article={blog}
                      className='col-sm-12 col-md-12 col-lg-6'
                    />
                  ))
                ) : (
                  <div className='col-md-12 text-center'>
                    <h2 className='f_p f_400 f_size_50 '>
                      Aucun R&eacute;sultat n&apos;a &eacute;t&eacute;
                      trouv&eacute;
                    </h2>
                  </div>
                )}
              </div>
            </div>
            <div className='col-lg-4'>
              <div className='blog-sidebar'>
                <BlogSearch countries={countries} categories={categories} />
                <BlogRecentPosts articles={articles} />
                <BlogCategories categories={categories} />
                <BlogTagCloud tags={tags} />
              </div>
            </div>
          </div>
        </div>
      </section>
      <ListPager itemCount={count} />
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({
  query,
  resolvedUrl,
}) => {
  const countriesSet = await api.getCountries()
  const catList = await api.getCategories({ context: AppContext.ARTICLE })
  const tagList = await api.getTags({ context: AppContext.ARTICLE, size:20 })
  const results = await api.getArticles(
    query as unknown as ArticleSearch & Pager,
  )
  return {
    props: {
      results,
      ...countriesSet,
      categories: catList.items,
      tags: tagList.items,
      url: resolvedUrl,
    },
  }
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
