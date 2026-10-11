import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useMemo, useState } from 'react'
import { LuSearch } from 'react-icons/lu'

import { openChat } from '@/components/Chatbot/openChat'
import Accordion from '@/components/EServices/Accordion'
import { FAQ_DATA } from '@/components/Section/FaqData'
import Layout from '@/Layouts/Layout'

const normalise = (text) =>
  String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/*
 * FAQ page.
 *
 * Same questions and answers as before (FAQ_DATA is still the single source,
 * also used by the assistant widget); only the presentation changes. The
 * search filters on the question titles, which are plain text.
 */
const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`
  const [term, setTerm] = useState('')

  const items = useMemo(() => {
    const needle = normalise(term.trim())
    return FAQ_DATA.filter(
      (item) => !needle || normalise(item.title).includes(needle),
    ).map((item) => ({
      label: String(item.title).trim(),
      content: item.content,
    }))
  }, [term])

  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>FAQ</title>
        <meta
          name='description'
          content='vous trouverez ci-dessous les réponses aux questions les plus fréquentes'
        />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>

      <div className='ac_page es_page fq_page'>
        <section className='la_hero'>
          <div className='la_hero_inner'>
            <h1>
              Vous vous posez des{' '}
              <span className='la_hl'>
                <span>questions</span>
              </span>{' '}
              ?
            </h1>
            <p className='la_lead'>
              Vous trouverez ci-dessous les réponses aux questions les plus
              fréquentes.
            </p>
            <label className='fq_search'>
              <LuSearch aria-hidden='true' />
              <input
                type='search'
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder='Rechercher une question'
                aria-label='Rechercher une question'
              />
            </label>
          </div>
        </section>

        <section className='fq_list'>
          {items.length > 0 ? (
            <Accordion key={term} items={items} className='fq_acc' />
          ) : (
            <p className='fq_empty'>
              Aucune question ne correspond à votre recherche.
            </p>
          )}
          <div className='es_faq_ask'>
            <button
              type='button'
              className='qa_btn is_outline'
              onClick={openChat}
            >
              Poser une autre question à l’assistante
            </button>
          </div>
        </section>
      </div>
    </>
  )
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
    >
      {page}
    </Layout>
  )
}

export default Page
