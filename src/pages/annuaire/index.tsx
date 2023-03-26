import Head from 'next/head'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'

import api from '@/api'
import {
  FlatCountry,
  FlatCity,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { ListResponse, Pager } from '@/api/models/filters'
import { Listing, ListingSearch } from '@/api/models/listing'
import ListItem from '@/components/Directory/ListItem'
import ListingSearchBar from '@/components/Directory/SearchBar'
import ListPager from '@/components/Footer/ListPager'
import Layout from '@/Layouts/Layout'

type Props = {
  results: ListResponse<Listing>
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  skills: FlatSkill[]
}

const Page = ({ results, countries, cities, professions, skills }: Props) => {
  const { items: listings, count, pageCount } = results
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`
  const classes = {
    form: 'row search_form text-center',
    group: 'form-group',
    select: 'form-control select-css',
    btnWrap: 'btn-small-flex',
  }
  return (
    <>
      <Head>
        <meta property='og:locale' content='fr_FR' />
        <meta property='og:type' content='website' />
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>Annuaires professionnels</title>
        <meta
          property='og:title'
          content='Qanoune.com: Annuaires professionnels'
        />
        <meta
          property='twitter:title'
          content='Qanoune.com: Annuaires professionnels'
        />

        <meta property='og:description' content='Annuaires professionnels' />
        <meta
          property='twitter:description'
          content='Annuaires professionnels'
        />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <section className='directory_area'>
        <div className='text-center'>
          <div className='breadcrumb_content text-center'>
            <ListingSearchBar
              countries={countries}
              cities={cities}
              professions={professions}
              skills={skills}
              classes={classes}
            />
          </div>
        </div>
      </section>
      <section className='directory_result'>
        <div className='container'>
          <div className='row p_service_info'>
            {listings && listings.length ? (
              listings.map((listing) => {
                return <ListItem key={listing.id} listing={listing} />
              })
            ) : (
              <div className='col-md-12 text-center'>
                <h2 className='f_p f_400 f_size_50 '>
                  Aucun R&eacute;sultat n&apos;a &eacute;t&eacute; trouv&eacute;
                </h2>
              </div>
            )}
          </div>
        </div>
      </section>
      <ListPager pageCount={pageCount}  />
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { query } = context
  const countries = await api.getCountries()
  const professions = await api.getProfessions()
  const results = await api.getListings(
    query as unknown as ListingSearch & Pager,
  )
  // TODO: add search bar data
  return { props: { ...countries, ...professions, results } }
}

Page.getLayout = (page) => {
  return (
    <Layout
      mClass='menu_four white_navbar'
      cClass='custom_container p0'
      nClass='mr-auto ml-auto'
      hbtnClass='menu_cus'
    >
      {page}
    </Layout>
  )
}

export default Page
