import { GetServerSideProps } from 'next'
import Head from 'next/head'
import React from 'react'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { Product } from '@/api/models/product'
import { planName } from '@/components/Adhesion/plans'
import ProCheckoutLv from '@/components/Checkout/lv/ProCheckoutLv'
import { planSlugFromQuery } from '@/components/Checkout/planSlug'
import Layout from '@/Layouts/Layout'

type Props = { plan: Product }

/**
 * The payment page of a cabinet that already exists: it chose Access Plus in the
 * form, and now chooses how to pay for it. Reached from the end of the form, and
 * from the cabinet's own space.
 */
const Page = ({ plan }: Props) => (
  <>
    <Head>
      <title>{`Paiement de votre plan ${planName(
        plan.slug,
        plan.displayName,
      )} | Qanoune`}</title>
      <meta name='robots' content='noindex' />
    </Head>
    <ProCheckoutLv plan={plan} />
  </>
)

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  // The old internal name is not shown in the address bar: Access Plus it is.
  if (typeof query.plan === 'string' && query.plan === 'plan-oustad') {
    const rest = new URLSearchParams()
    Object.entries(query).forEach(([key, value]) => {
      if (key !== 'plan' && typeof value === 'string') rest.set(key, value)
    })
    rest.set('plan', 'access-plus')
    return {
      redirect: {
        destination: `/paiement?${rest.toString()}`,
        permanent: false,
      },
    }
  }

  const slug = planSlugFromQuery(query.plan) ?? 'plan-oustad'
  const products = await api.getProducts({ market: AccountType.PRO })
  const plan = products.items.find((item) => item.slug === slug)

  // Only Access Plus is paid for here: Access is free, and Suits is paid through
  // the link the team sends after it accepts the request. Anything else starts at
  // the form, where the plan is chosen.
  if (!plan || slug !== 'plan-oustad') {
    return {
      redirect: {
        destination: `/adhesion?plan=${encodeURIComponent(
          slug === 'plan-suits' ? 'suits' : 'access',
        )}#inscription`,
        permanent: false,
      },
    }
  }

  // Plain JSON: the catalogue may carry values Next cannot serialise.
  return { props: { plan: JSON.parse(JSON.stringify(plan)) } }
}

Page.getLayout = (page: React.ReactNode) => (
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
