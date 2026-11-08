import Head from 'next/head'
import { useRouter } from 'next/router'
import React from 'react'
import {
  LuFileSignature,
  LuHeartHandshake,
  LuUsers,
  LuVideo,
} from 'react-icons/lu'

import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import { openChat } from '@/components/Chatbot/openChat'
import {
  AIDE,
  CONTRACTEK,
  PAYS_COUVERTS,
  RESERVATION_URL,
} from '@/components/EServices/data'
import Journey from '@/components/EServices/Journey'
import QuickAnswer from '@/components/EServices/QuickAnswer'
import ServiceCard from '@/components/EServices/ServiceCard'
import Subscriptions from '@/components/EServices/Subscriptions'
import ComingSoon from '@/components/Qanoune/ComingSoon'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import NoteBubble from '@/components/Qanoune/NoteBubble'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'

/*
 * E-services page.
 *
 * Replaces the previous Breadcrumb + Features + PriceList layout with the
 * "Qanoune Connect" export design (src/routes/e-services.index.tsx).
 *
 * The old page pulled its plans from api.getProducts() in getServerSideProps.
 * The export's content is much richer than the Product shape (baseline, inclus,
 * workflow, themes, engagement…), so it ships as static copy in
 * components/EServices/data.ts and this page is now fully static. Put the API
 * back once the catalogue can carry those fields.
 */
const Page = () => {
  const router = useRouter()
  const { consultation: CONSULTATION, orientation: ORIENTATION } =
    useCatalogue()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>
          E-services : qualification, orientation, secrétariat juridique |
          Qanoune
        </title>
        <meta
          name='description'
          content='E-Consultation de qualification, E-Orientation par matching, secrétariat juridique externalisé pour startups, TPE-PME et particuliers, et modèles Contratèque.'
        />
        <meta property='og:title' content='Les e-services Qanoune' />
        <meta
          property='og:description'
          content='Qualifiez votre problème, faites-vous orienter vers le bon cabinet et externalisez vos formalités juridiques.'
        />
        <meta property='og:type' content='website' />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>

      <div className='es_page'>
        <section className='es_hero'>
          <div className='es_wide'>
            <p className='es_countries'>
              <span className='es_countries_list'>
                {PAYS_COUVERTS.map((c) => (
                  <span key={c}>
                    <img src={flagSrc(c)} alt={`Drapeau ${c}`} loading='lazy' />{' '}
                    {c}
                  </span>
                ))}
              </span>
            </p>

            <h1>
              <span className='es_hero_title_line'>
                Les{' '}
                <span className='qa_highlight'>
                  <span>e-services</span>
                </span>
              </span>{' '}
              <span className='es_hero_title_line'>et tarifs Qanoune</span>
            </h1>
            <p className='es_hero_lead'>
              Un seul parcours : faites qualifier votre besoin, obtenez votre
              e-consultation, confiez vos formalités et, si nécessaire, soyez
              orienté vers le professionnel adapté.
            </p>

            <div className='es_hero_links'>
              <a href='#parcours'>Le parcours e-services</a>
              <a href='#abonnements'>Abonnements</a>
              <a href='#faq'>FAQ</a>
            </div>
          </div>
        </section>

        <QuickAnswer />

        <Journey>
          <div className='es_cards'>
            <ServiceCard
              service={CONSULTATION}
              icon={LuVideo}
              cta='Réserver'
              ctaHref={RESERVATION_URL}
            />
            <div id='orientation' className='es_cards_slot'>
              <ComingSoon>
                <ServiceCard
                  service={ORIENTATION}
                  icon={LuUsers}
                  cta="Lancer l'E-orientation"
                  ctaHref='/orientation'
                />
              </ComingSoon>
            </div>
            <div id='contractek' className='es_cards_slot'>
              {/* Not open yet: announced, blurred and not clickable. */}
              <ComingSoon>
                <ServiceCard
                  service={CONTRACTEK}
                  icon={LuFileSignature}
                  cta='Ouvrir la Contratèque'
                  ctaHref='/contractek'
                />
              </ComingSoon>
            </div>
          </div>

          <NoteBubble className='has_gap'>
            l&apos;E-Consultation n&apos;est pas une consultation d&apos;avocat.
            C&apos;est un entretien de qualification avec un conseiller de
            l&apos;équipe Qanoune, qui permet ensuite, si nécessaire, de vous
            orienter vers le professionnel ou le cabinet le plus adapté.
          </NoteBubble>
        </Journey>

        <Subscriptions />

        <section className='es_aide'>
          <ComingSoon>
            <div className='es_aide_card'>
              <div className='es_aide_body'>
                <p className='es_aide_eyebrow'>
                  <LuHeartHandshake /> Service solidaire
                </p>
                <h2>{AIDE.nom}</h2>
                <p>{AIDE.baseline}</p>
              </div>
              <a
                className='qa_btn is_secondary'
                href='https://www.aide-juridictionnelle.justice.fr/'
                target='_blank'
                rel='noopener noreferrer'
              >
                Vérifier mon éligibilité
              </a>
            </div>
          </ComingSoon>
        </section>

        <section id='faq' className='es_faq'>
          <h2>Questions fréquentes</h2>
          <p className='es_faq_lead'>
            L&apos;assistante Qanoune répond en direct à vos questions sur les
            e-services, les tarifs et les délais.
          </p>
          <button
            type='button'
            className='qa_btn is_primary es_faq_ask'
            onClick={openChat}
          >
            Poser une question à l’assistante
          </button>
        </section>

        <TestimonialsCta />
      </div>
    </>
  )
}

export default Page
