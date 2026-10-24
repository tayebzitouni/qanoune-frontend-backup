import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import React from 'react'
import { LuArrowLeft } from 'react-icons/lu'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import { Product } from '@/api/models/product'
import SignupForm from '@/components/SignupForm/SignupForm'
import Layout from '@/Layouts/Layout'

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  plans: Product[]
  initialPlanSlug: string | null
  initialPeriod: 'annuel' | 'mensuel'
}

const Page = (props: Props) => {
  const {
    cities,
    professions,
    plans,
    countries,
    initialPlanSlug,
    initialPeriod,
  } = props

  return (
    <>
      <Head>
        <title>Rejoindre Qanoune</title>
        <meta property='og:title' content='Rejoindre Qanoune' />
        <meta
          property='og:description'
          content='Inscription pour les professionnels du droit et du chiffre'
          key='ogDescription'
        />
      </Head>

      <div className='ob_page'>
        <section className='ob_hero'>
          <div className='ob_hero_inner'>
            <Link href='/adhesion'>
              <a className='ob_back'>
                <LuArrowLeft
                  style={{ display: 'inline', verticalAlign: '-2px' }}
                />{' '}
                Les plans d&apos;adhésion
              </a>
            </Link>
            <h1>
              Créer votre <span className='ob_hl'>espace en ligne</span>
            </h1>
            <p>
              Rejoignez notre réseau international de cabinets. Choisissez votre
              plan, renseignez votre compte, puis validez votre demande.
            </p>
          </div>
        </section>

        <div className='ob_wrap'>
          <div className='ob_card'>
            <SignupForm
              plans={plans}
              initialPlanSlug={initialPlanSlug ?? undefined}
              initialPeriod={initialPeriod}
              professions={professions}
              countries={countries}
              cities={cities}
            />
          </div>
        </div>
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const countries = await api.getCountries()
  const professions = await api.getProfessions()
  const productResults = await api.getProducts({ market: AccountType.PRO })
  return {
    props: {
      ...countries,
      ...professions,
      plans: productResults.items,
      initialPlanSlug: typeof query.plan === 'string' ? query.plan : null,
      initialPeriod: query.periodicite === 'mensuel' ? 'mensuel' : 'annuel',
    },
  }
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
      bgClass='blue_background'
    >
      {page}
    </Layout>
  )
}

export default Page
