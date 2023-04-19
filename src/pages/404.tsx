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

const Page = () => (
  <>
    <Head>
      <title>Page introuvable</title>
    </Head>
    <Breadcrumb
      breadcrumbClass='breadcrumb_area'
      title='Page <b>introuvable</b>'
    />
    <section className='blog_area_two sec_pad'>
      <div className='container'>
        <div className='row'>
          <div className='col-12'>
            <h5 className='blog_subtitle text-center'>
              Cette page n&apos;existe pas
            </h5>

          </div>
        </div>
      </div>
    </section>
  </>
)

export default Page
