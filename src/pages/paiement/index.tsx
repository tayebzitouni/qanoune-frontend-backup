import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import React from 'react'
import { LuArrowLeft } from 'react-icons/lu'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { FlatCountry } from '@/api/models/common'
import { Product } from '@/api/models/product'
import { planName } from '@/components/Adhesion/plans'
import { planSlugFromQuery } from '@/components/Checkout/planSlug'
import ProCheckout from '@/components/Checkout/ProCheckout'
import RegistrationSteps from '@/components/Checkout/RegistrationSteps'
import Layout from '@/Layouts/Layout'

type Props = {
  plan: Product
  countries: FlatCountry[]
}

const Page = ({ plan, countries }: Props) => {
  const name = planName(plan.slug, plan.displayName)

  return (
    <>
      <Head>
        <title>{`Paiement de votre offre ${name} | Qanoune`}</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='ob_page'>
        <section className='ob_hero'>
          <div className='ob_hero_inner'>
            <Link href='/signup'>
              <a className='ob_back'>
                <LuArrowLeft
                  style={{ display: 'inline', verticalAlign: '-2px' }}
                />{' '}
                Les offres
              </a>
            </Link>
            <p className='co_kicker'>Adhésion professionnelle</p>
            <h1>
              Votre offre <span className='ob_hl'>{name}</span>
            </h1>
            <p>
              Confirmez votre offre et réglez-la. Une fois le paiement accepté,
              vous complétez le profil de votre cabinet.
            </p>
          </div>
        </section>

        <div className='co_wrap'>
          <div className='co_steps_card ob_card'>
            <RegistrationSteps current={1} />
          </div>
          <ProCheckout plan={plan} countries={countries} />
        </div>
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const slug = planSlugFromQuery(query.plan)
  const [countries, products] = await Promise.all([
    api.getCountries(),
    api.getProducts({ market: AccountType.PRO }),
  ])
  const plan = slug ? products.items.find((p) => p.slug === slug) : undefined

  // No offer chosen (or one that does not exist): choosing one comes first.
  if (!plan) {
    return { redirect: { destination: '/signup', permanent: false } }
  }

  return { props: { plan, countries: countries.countries } }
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
