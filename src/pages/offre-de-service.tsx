import Head from 'next/head'
import { GetServerSideProps } from 'next/types'
import React from 'react'

import api from '@/api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ListResponse } from '@/api/models/filters'
import { Product } from '@/api/models/product'
import { CONTRACT_MODELS } from '@/components/Contractek/data'
import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'
import MultiStep from '@/widgets/MultiStepWidget'

type Props = {
  results: ListResponse<Product>
  url: string
  defaultPlan: string
  defaultMessage: string
  defaultFeature: string
  countries: FlatCountry[]
  cities: FlatCity[]
}

const Page = (props: Props) => {
  const {
    url,
    defaultPlan,
    defaultMessage,
    defaultFeature,
    countries,
    cities,
    results,
  } = props
  const { items: plans } = results

  const title = 'Qanoune.com: Offre de service'
  const description =
    'Chez Qanoune, tous nos clients sont considérés et profitent de services 100% en ligne de qualité, habituellement trop coûteux.<br/> <b>Des prestations en moyenne 40% moins élevées qu’ailleurs. </br>'
  return (
    <>
      <Head>
        <meta property='twitter:url' content={url} />
        <meta property='og:url' content={url} />
        <title>Offre de Service</title>
        <meta property='og:title' content={title} />
        <meta property='twitter:title' content={title} />
        <meta property='og:description' content={description} />
        <meta property='twitter:description' content={description} />
      </Head>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Les <b>e-services</b> et <b>tarifs</b> Qanoune'
      />
      <section className='contact_info_area sec_pad'>
        <div className='container'>
          <div className='row justify-content-center'>
            <div className='contact_form col-lg-offset-2 col-lg-8 '>
              <MultiStep
                plans={plans}
                defaultPlan={defaultPlan}
                defaultMessage={defaultMessage}
                defaultFeature={defaultFeature}
                countries={countries}
                cities={cities}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({
  resolvedUrl,
  query,
}) => {
  const results = await api.getProducts({
    orderBy: 'rank',
    order: 'asc',
  })
  const locationData = await api.getCountries().catch(() => ({
    countries: [],
    cities: [],
  }))

  const model =
    typeof query.modele === 'string'
      ? CONTRACT_MODELS.find((item) => item.slug === query.modele)
      : undefined
  const orientation =
    typeof query.orientation === 'string'
      ? query.orientation.slice(0, 1000)
      : ''
  const modelMessage = model
    ? `Demande Contratèque : ${model.title} (${model.price} €).${
        query.audit === '1'
          ? ' Option audit et relecture sous 48 h demandée.'
          : ''
      } Pays à préciser avec le client.`
    : ''

  return {
    props: {
      results,
      url: resolvedUrl,
      defaultPlan: query.plan || null,
      defaultMessage: orientation || modelMessage,
      defaultFeature: typeof query.feature === 'string' ? query.feature : '',
      countries: locationData.countries,
      cities: locationData.cities,
    },
  }
}

Page.getLayout = (page) => {
  return (
    <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
      {page}
    </Layout>
  )
}

export default Page
