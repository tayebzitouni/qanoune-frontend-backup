import Head from 'next/head'
import { useRouter } from 'next/router'

import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'
import ArticleListWidget from '@/widgets/ArticleListWidget'
import BlogSideBarWidget from '@/widgets/BlogSideBarWidget'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>Guides Juridique</title>
        <meta property='article:section' content='Guide Juridique' />
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Guides <b>juridiques</b>'
        description={` `}
      />
      <section className='blog_area_two sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-12'>
              <h5 className='blog_subtitle text-center'>
                Parce que{' '}
                <b>« La loi ne protège pas ceux qui l&apos;ignorent »</b> et que{' '}
                <b>« nul n’est censé ignorer la loi »</b>
              </h5>
              <div className='mtb-50'>
                <p className='f_400 f_size_18 mb-0 text-left'>
                  Qanoune met à disposition régulièrement des guides juridiques,
                  permettant d’informer sur les procédures juridiques
                  applicables dans les différentes juridictions françaises,
                  algériennes, marocaines, et tunisiennes. Et ce, de manière
                  simple et interactive.
                </p>
                <br />
                <span className='f_300  text-left text-orange'>*</span> Les
                lecteurs peuvent échanger leurs expériences, ou poser leurs
                questions directement aux Experts rédacteurs du guide si besoin
                d’avantages d’éclairage !
              </div>
            </div>
            <div className='col-lg-8'>
              <ArticleListWidget />
            </div>
            <div className='col-lg-4'>
              <BlogSideBarWidget />
            </div>
          </div>
        </div>
      </section>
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
