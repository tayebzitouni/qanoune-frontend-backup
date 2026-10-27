import Head from 'next/head'
import Link from 'next/link'
import { GetServerSideProps } from 'next/types'
import React, { useMemo, useState } from 'react'
import { LuArrowRight, LuFileSignature, LuSearch } from 'react-icons/lu'

import api from '@/api'
import { Product } from '@/api/models/product'
import {
  ContractModel,
  contractModelsFromProduct,
} from '@/components/Contractek/data'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import Layout from '@/Layouts/Layout'

const categories = [
  'Toutes',
  'Entreprise',
  'Travail',
  'Immobilier',
  'Particulier',
]
const countries = ['Algérie', 'Tunisie', 'Maroc', 'France']

const languageCode = (language: string) => {
  const normalized = language.toLowerCase()
  if (normalized.startsWith('fr')) return 'FR'
  if (normalized.startsWith('ar')) return 'AR'
  if (normalized.startsWith('en') || normalized.startsWith('ang')) return 'EN'
  return language
}

const dzdPrice = (price: number) =>
  price === 29 ? 3500 : Math.round((price * 150) / 10) * 10

type Props = { models: ContractModel[] }

const Page = ({ models: catalogue }: Props) => {
  const [category, setCategory] = useState('Toutes')
  const [country, setCountry] = useState('Tous')
  const models = useMemo(
    () =>
      catalogue.filter(
        (model) =>
          (category === 'Toutes' || model.category === category) &&
          (country === 'Tous' || model.countries.includes(country)),
      ),
    [catalogue, category, country],
  )

  return (
    <>
      <Head>
        <title>Contratèque | Qanoune</title>
        <meta
          name='description'
          content='Modèles de contrats personnalisables pour entreprises et particuliers.'
        />
      </Head>
      <main className='ct_page'>
        <header className='ct_hero'>
          <div className='ct_wrap'>
            <p className='ct_eyebrow'>
              <LuFileSignature /> Modèles de contrats
            </p>
            <h1>
              Contratèque <span>Qanoune</span>
            </h1>
            <p>
              La bibliothèque de modèles contractuels Qanoune : documents
              personnalisables, audit et relecture par un conseiller.
            </p>
            <div className='ct_starting_price'>
              <strong>à partir de 19 €</strong>
              <span>par modèle</span>
            </div>
          </div>
        </header>
        <section className='ct_wrap ct_content'>
          <div className='ct_catalogue_title'>
            <h2>Catalogue des modèles</h2>
            <span aria-hidden='true' />
          </div>

          <div className='ct_filters' aria-label='Filtres des modèles'>
            <div className='ct_filter_pills'>
              {categories.map((item) => (
                <button
                  type='button'
                  className={category === item ? 'is_active' : ''}
                  onClick={() => setCategory(item)}
                  key={item}
                >
                  {item}
                </button>
              ))}
            </div>
            <span className='ct_filter_divider' aria-hidden='true' />
            <div className='ct_filter_pills ct_country_pills'>
              <button
                type='button'
                className={country === 'Tous' ? 'is_active' : ''}
                onClick={() => setCountry('Tous')}
              >
                Tous
              </button>
              {countries.map((item) => (
                <button
                  type='button'
                  className={country === item ? 'is_active' : ''}
                  onClick={() => setCountry(item)}
                  aria-label={item}
                  title={item}
                  key={item}
                >
                  <img src={flagSrc(item)} alt='' />
                </button>
              ))}
            </div>
          </div>
          <p className='ct_result_count'>
            {models.length} modèle(s) disponible(s)
          </p>

          <div className='ct_grid'>
            {models.map((model) => (
              <article className='ct_card' key={model.id || model.slug}>
                <div className='ct_card_top'>
                  <span>{model.category}</span>
                  <span className='ct_card_flags'>
                    {model.countries.map((item) => (
                      <img
                        src={flagSrc(item)}
                        alt={item}
                        title={item}
                        key={item}
                      />
                    ))}
                  </span>
                </div>
                <h2>{model.title}</h2>
                <p>{model.summary}</p>
                <div className='ct_price_row'>
                  <span className='ct_price'>
                    <strong>{model.price} €</strong>
                    <small>
                      ≈ {dzdPrice(model.price).toLocaleString('fr-FR')} DZD
                    </small>
                  </span>
                  <span className='ct_languages'>
                    {model.languages.map(languageCode).join(' / ')}
                  </span>
                </div>
                <div className='ct_card_actions'>
                  <Link
                    href={`/offre-de-service?plan=contractek&modele=${model.slug}${model.id ? `&feature=${model.id}` : ''}`}
                  >
                    <a className='qa_btn is_primary is_full'>
                      Personnaliser <LuArrowRight />
                    </a>
                  </Link>
                  <Link
                    href={`/offre-de-service?plan=contractek&modele=${model.slug}&audit=1${model.id ? `&feature=${model.id}` : ''}`}
                  >
                    <a
                      className='ct_audit'
                      aria-label={`Audit et relecture de ${model.title}`}
                      title='Audit et relecture sous 48 h'
                    >
                      <LuSearch />
                    </a>
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className='ct_notice'>
            La personnalisation et le paiement restent traités dans le parcours
            sécurisé Qanoune. La disponibilité finale dépend du catalogue publié
            par l’administration.
          </p>
          <section className='ct_regular'>
            <h2>Des besoins plus réguliers ?</h2>
            <p>
              Découvrez les forfaits Qanoune pour gérer davantage de documents,
              de relectures et de besoins juridiques.
            </p>
            <Link href='/service#abonnements'>
              <a className='qa_btn is_gold'>
                Découvrir nos forfaits <LuArrowRight />
              </a>
            </Link>
          </section>
        </section>
      </main>
    </>
  )
}

Page.getLayout = (page) => (
  <Layout mClass='menu_four' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  let product: Product | undefined
  try {
    const result = await api.getProducts({ orderBy: 'rank', order: 'asc' })
    product = result.items.find((item) => item.slug === 'contractek')
  } catch {
    // The fallback catalogue keeps the local preview readable. As soon as the
    // API answers, its admin-managed features replace it entirely.
  }

  return { props: { models: contractModelsFromProduct(product) } }
}
export default Page
