import Head from 'next/head'
import { GetServerSideProps } from 'next/types'
import React from 'react'

import api from '@/api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { Listing } from '@/api/models/listing'
import { Product } from '@/api/models/product'
import { isDemoMode, searchDemo } from '@/components/Annuaire/demoProfessionals'
import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import OrientationQuestionnaire from '@/components/Orientation/OrientationQuestionnaire'
import {
  OrientationQuestion,
  questionsFromProduct,
} from '@/components/Orientation/questionnaire'
import Layout from '@/Layouts/Layout'

type Props = {
  questions: OrientationQuestion[]
  professionals: Listing[]
  countries: FlatCountry[]
  cities: FlatCity[]
  productId: string | null
  productPrice: number
}

const OrientationPage = ({
  questions,
  professionals,
  countries,
  cities,
  productId,
  productPrice,
}: Props) => {
  const { orientation } = useCatalogue()
  return (
    <>
      <Head>
        <title>E-Orientation | Qanoune</title>
        <meta
          name='description'
          content='Répondez à quelques questions et laissez Qanoune identifier les cabinets les plus adaptés à votre situation.'
        />
      </Head>

      <main className='orientation_page'>
        <header className='orientation_hero'>
          <div className='orientation_shell'>
            <p className='orientation_eyebrow'>E-Orientation Qanoune</p>
            <h1>
              Trouvez le <span>professionnel adapté</span>
            </h1>
            <p>
              Notre assistant croise votre problématique, votre pays, votre
              langue et vos disponibilités. Répondez comme dans une
              conversation, puis débloquez la mise en relation proposée.
            </p>
            <div className='orientation_price'>
              <strong>{orientation.prix}</strong>
              <span>{orientation.prixLocal} · tarif Qanoune</span>
            </div>
          </div>
        </header>

        <div className='orientation_shell orientation_form_wrap'>
          <OrientationQuestionnaire
            questions={questions}
            professionals={professionals}
            countries={countries}
            cities={cities}
            productId={productId}
            productPrice={productPrice}
          />
        </div>
      </main>
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  let product: Product | undefined
  const [locationData, directory] = await Promise.all([
    api.getCountries().catch(() => ({ countries: [], cities: [] })),
    api.getListings({ page: 1, size: 80 }).catch(() => ({
      items: [] as Listing[],
      count: 0,
      pageCount: 0,
    })),
  ])
  try {
    const result = await api.getProducts({ orderBy: 'rank', order: 'asc' })
    product = result.items.find((item) => item.slug === 'e-orientation')
  } catch {
    // The questionnaire remains usable in a local/offline preview. The live
    // catalogue is still retried on every request and always wins when present.
  }

  const questions = questionsFromProduct(product)
  const professionals =
    isDemoMode() && directory.count === 0
      ? searchDemo({ page: 1, size: 80 }).items
      : directory.items
  return {
    props: {
      questions,
      professionals,
      productId: product?.id ?? null,
      productPrice: product?.price ?? 0,
      ...locationData,
    },
  }
}

OrientationPage.getLayout = (page) => (
  <Layout mClass='menu_four' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default OrientationPage
