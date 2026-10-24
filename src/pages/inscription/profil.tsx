import { GetServerSideProps } from 'next'
import Head from 'next/head'
import React from 'react'

import api from '@/api'
import { FlatCity, FlatCountry, FlatProfession } from '@/api/models/common'
import ProfileStep from '@/components/Registration/ProfileStep'
import Layout from '@/Layouts/Layout'

type Props = {
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  emailStep: boolean
}

const Page = ({ countries, cities, professions, emailStep }: Props) => (
  <>
    <Head>
      <title>Compléter le profil de votre cabinet | Qanoune</title>
      <meta name='robots' content='noindex' />
    </Head>

    <div className='ob_page'>
      <section className='ob_hero'>
        <div className='ob_hero_inner'>
          <p className='co_kicker'>Adhésion professionnelle</p>
          <h1>
            Complétez le profil de votre <span className='ob_hl'>cabinet</span>
          </h1>
          <p>
            Votre paiement est accepté. Dernière étape : présentez votre cabinet
            et confirmez votre adresse e-mail pour accéder à votre espace.
          </p>
        </div>
      </section>

      <ProfileStep
        countries={countries}
        cities={cities}
        professions={professions}
        emailStep={emailStep}
      />
    </div>
  </>
)

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const [countries, professions] = await Promise.all([
    api.getCountries(),
    api.getProfessions(),
  ])
  return {
    props: {
      ...countries,
      ...professions,
      emailStep: query.etape === 'email',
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
