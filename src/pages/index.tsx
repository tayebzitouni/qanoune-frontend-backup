import { GetServerSideProps } from 'next'
import Head from 'next/head'
import React from 'react'

import api from '@/api'
import { Article } from '@/api/models/article'
import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { ListResponse } from '@/api/models/filters'
import AdhesionBand from '@/components/Accueil/AdhesionBand'
import AdvantagesCards from '@/components/Accueil/AdvantagesCards'
import EServicesBand from '@/components/Accueil/EServicesBand'
import HomeHero from '@/components/Accueil/HomeHero'
import ProofBanners from '@/components/Accueil/ProofBanners'
import ShortcutCards from '@/components/Accueil/ShortcutCards'
import SubjectsSection from '@/components/Accueil/SubjectsSection'
import TrustRow from '@/components/Accueil/TrustRow'
import HomeBlog from '@/components/Blog/HomeBlogSection'
import SectionPresentation from '@/components/Section/SectionPresentation'
import Testimonial from '@/components/Testimonial/Testimonial'

export type HomeProps = {
  blogList: ListResponse<Article>
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  skills: FlatSkill[]
}

const Home = (props: HomeProps) => {
  const { blogList, countries, cities, professions, skills } = props

  const basePath = process.env.NEXT_PUBLIC_HOSTNAME
  const imgPath = `${basePath}/img/logo_preview_h3eywm.png`
  return (
    <>
      <Head>
        <meta property='og:type' content='website' />
        <title>Qanoune.com</title>
        <meta property='og:title' content='Qanoune.com' />
        <meta property='og:image' content={imgPath} key='ogImage' />
        <meta property='twitter:card' content='summary_large_image' />
        <meta
          property='og:description'
          content='Une Legaltech de mise en relation avec les professionnels du droit et du chiffre de la zone Europe-Maghreb. Jamais la recherche d’avocat, d’huissier, notaire, expert-comptable, n’a été plus facile. Consultez des experts dans leurs domaines.'
          key='ogDescription'
        />
      </Head>
      <div className='ac_page'>
        <HomeHero
          countries={countries}
          cities={cities}
          professions={professions}
          skills={skills}
        />
        <ShortcutCards />
        <ProofBanners />
        <AdvantagesCards />
        <SectionPresentation />
        <TrustRow />
        <AdhesionBand />
        <EServicesBand />
        <SubjectsSection />
        <Testimonial />
        <HomeBlog articles={blogList.items} />
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async () => {
  const countries = await api.getCountries()
  const professions = await api.getProfessions()
  const blogList = await api.getArticles({ size: 3 })
  return { props: { ...countries, ...professions, blogList } }
}
export default Home
