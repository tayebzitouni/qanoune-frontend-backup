
import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useRouter } from 'next/router'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { ListResponse } from '@/api/models/filters'
import { Product } from '@/api/models/product'
import Features from '@/components/Features/Features'
import PriceList from '@/components/Pricing/PriceList'
import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'

type Props = {
  results: ListResponse<Product>
  url: string
}
const Page = (props: Props) => {
  const { results, url } = props
  const { items: products } = results
  return (
    <>
      <Head>
        <meta property='twitter:url' content={url} />
        <meta property='og:url' content={url} />
        <title>E-Services</title>
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area big_area'
        title='E-<b>services</b>'
      />
      <Features />
      <section className='sec_pad blue_background2'>
        <div className='price_content price_content_two mt-20'>
          <div className='hosting_title text-center'>
            <h2 className={`f_p f_size_30 l_height50 f_400`}>
              Abonnements <b>Qanoune</b>
            </h2>
          </div>
          <PriceList products={products} />
        </div>
      </section>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({
  resolvedUrl,
}) => {
  const results = await api.getProducts({
    market: AccountType.CLIENT,
    orderBy: 'rank',
    order: 'asc'
  })

  return { props: { results, url: resolvedUrl } }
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
