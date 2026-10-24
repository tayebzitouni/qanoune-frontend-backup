import { GetServerSideProps } from 'next'
import Head from 'next/head'
import React from 'react'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { FlatCountry } from '@/api/models/common'
import { Product } from '@/api/models/product'
import { planName } from '@/components/Adhesion/plans'
import { planSlugFromQuery } from '@/components/Checkout/planSlug'
import ProCheckout from '@/components/Checkout/ProCheckout'
import Layout from '@/Layouts/Layout'

type Props = { plan: Product; countries: FlatCountry[] }

const Page = ({ plan, countries }: Props) => (
  <>
    <Head>
      <title>{`Paiement de votre plan ${planName(
        plan.slug,
        plan.displayName,
      )} | Qanoune`}</title>
      <meta name='robots' content='noindex' />
    </Head>
    <ProCheckout plan={plan} countries={countries} />
  </>
)

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const slug = planSlugFromQuery(query.plan)
  const [products, countries] = await Promise.all([
    api.getProducts({ market: AccountType.PRO }),
    api.getCountries(),
  ])
  const plan = slug ? products.items.find((p) => p.slug === slug) : undefined

  // No offer chosen (or one that does not exist): choosing one comes first.
  if (!plan) {
    return { redirect: { destination: '/signup', permanent: false } }
  }

  // Plain JSON: the catalogue may carry values Next cannot serialise.
  return {
    props: {
      plan: JSON.parse(JSON.stringify(plan)),
      countries: JSON.parse(JSON.stringify(countries.countries)),
    },
  }
}

Page.getLayout = (page) => (
  <Layout
    slogo='sticky_logo'
    mClass='menu_four'
    nClass='w_menu ml-auto mr-auto'
    bgClass='blue_background'
  >
    {page}
  </Layout>
)

export default Page
