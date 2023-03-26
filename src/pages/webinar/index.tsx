import Head from 'next/head'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import { FaSearch } from 'react-icons/fa'

import api from '@/api'
import { ListResponse, Pager } from '@/api/models/filters'
import { Webinar, WebinarSearch } from '@/api/models/webinar'
import WebinarItem from '@/components/Webinar/WebinarItem'
import Layout from '@/Layouts/Layout'

type Props = {
  results: ListResponse<Webinar>
  url: string
}

const Page = ({ results, url }: Props) => {
  const { items: webinars, pageCount, count } = results
  return (
    <>
      <Head>
        <meta property='twitter:url' content={url} />
        <meta property='og:url' content={url} />
        <title>Webinaires & Podcasts</title>
        <meta
          name='description'
          content='vous trouverez ci-dessous les réponses aux questions les plus fréquentes'
        />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <div className='body_wrapper'>
        <section
          id='webinar-header'
          className='breadcrumb_area breadcrumb_area_webinar big_area'
        >
          <div className='container'>
            <div className='breadcrumb_content breadcrumb_content_webinar text-left'>
              <h1 className='f_p f_400 f_size_50 w_color l_height50 mb_20'>
                Webinaires & <b>Podcasts</b>
              </h1>
              <form>
                <div className='form-group search-form input-group width_65_percent'>
                  <input
                    type='text'
                    className='form-control b_radius'
                    placeholder='Mot clé'
                    name='search'
                  />
                  <button>
                    <FaSearch />
                  </button>
                </div>
              </form>
              <div className='grb_btn_filter'>
                <button className='btn_filter'>Passé</button>
                <button className='btn_filter'>À venir</button>
                <button className='btn_filter'>Gratuits</button>
                <button className='btn_filter'>Payants</button>
              </div>
            </div>
          </div>
        </section>
        <section id='webinar-list' className='webinar_area sec_pad'>
          <div className='container'>
            <div className='row'>
              <div className='col-lg-12 blog_grid_info'>
                <div className='row'>
                  {webinars && webinars.length ? (
                    webinars.map((webinar) => (
                      <WebinarItem
                        key={webinar.id}
                        webinar={webinar}
                        className='col-sm-12 col-md-12 col-lg-6'
                      />
                    ))
                  ) : (
                    <div className='col-md-12 text-center'>
                      <h2 className='f_p f_400 f_size_50 w_color'>
                        Aucun R&eacute;sultat n&apos;a &eacute;t&eacute;
                        trouv&eacute;
                      </h2>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({
  query,
  resolvedUrl,
}) => {
  const results = await api.getWebinars(
    query as unknown as WebinarSearch & Pager,
  )
  return {
    props: {
      url: resolvedUrl,
      results,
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
