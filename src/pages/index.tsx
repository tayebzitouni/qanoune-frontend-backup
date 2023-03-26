import { GetServerSideProps } from 'next'
import Head from 'next/head'

import api from '@/api'
import { Article } from '@/api/models/article'
import {
  FlatCity, FlatCountry, FlatProfession,
  FlatSkill
} from '@/api/models/common'
import { ListResponse } from '@/api/models/filters'
import HomeBlogWidget from '@/components/Blog/HomeBlogSection'
import HomeSearchBanner from '@/components/Directory/HomeSearchBanner'
import SectionAction from '@/components/Section/SectionAction'
import SectionPresentation from '@/components/Section/SectionPresentation'
import AdvantagesSection from '@/components/Service/AdvantagesSection'
import Testimonial from '@/components/Testimonial/Testimonial'
import Layout from '@/Layouts/Layout'

type Props = {
  blogList: ListResponse<Article>
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  skills: FlatSkill[]
}

const Page = (props: Props) => {
  const { blogList, countries, cities, professions, skills } = props
  console.log({skills, professions});
  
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
      <HomeSearchBanner
        countries={countries}
        cities={cities}
        professions={professions}
        skills={skills}
      />
      <AdvantagesSection />
      <SectionPresentation />
      <Testimonial />
      <SectionAction />
      <HomeBlogWidget articles={blogList.items} />
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const countries = await api.getCountries()
  const professions = await api.getProfessions()
  const blogList = await api.getArticles({ size: 3 })
  return { props: { ...countries, ...professions, blogList } }
}

Page.getLayout = (page) => {
  return (
    <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
      {page}
    </Layout>
  )
}

export default Page
