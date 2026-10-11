import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React from 'react'
import {
  LuBot,
  LuFileSignature,
  LuHeartHandshake,
  LuVideo,
} from 'react-icons/lu'

import { openChat } from '@/components/Chatbot/openChat'
import Accordion from '@/components/EServices/Accordion'
import {
  AIDE,
  CONSULTATION,
  CONTRACTEK,
  FAQ,
  ORDER_URL,
  ORIENTATION,
  PAYS_COUVERTS,
  RESERVATION_URL,
} from '@/components/EServices/data'
import Journey from '@/components/EServices/Journey'
import ServiceBlock from '@/components/EServices/ServiceBlock'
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
              Les{' '}
              <span className='qa_highlight'>
                <span>e-services</span>
              </span>{' '}
              et tarifs Qanoune
            </h1>
            <p className='es_hero_lead'>
              Un seul parcours : faites qualifier votre besoin, obtenez votre
              e-consultation, confiez vos formalités et, si nécessaire, soyez
              orienté vers le professionnel adapté. Vous ne réglez que ce qui
              est prédéfini.
            </p>

            <div className='es_hero_links'>
              <a href='#parcours'>Le parcours e-services</a>
              <a href='#a-la-carte'>Services à la carte</a>
              <a href='#abonnements'>Abonnements</a>
              <a href='#faq'>FAQ</a>
            </div>
          </div>
        </section>

        <Journey />

        <section id='a-la-carte' className='es_alacarte'>
          <div className='es_alacarte_head'>
            <h2>Services à la carte</h2>
            <p>
              Sans engagement : vous payez uniquement la prestation dont vous
              avez besoin.
            </p>
          </div>

          <div className='es_block'>
            <ServiceBlock
              service={CONSULTATION}
              icon={LuVideo}
              eyebrow="Téléconsultation de qualification avec l'équipe Qanoune"
              cta='Réserver ma qualification'
              ctaHref={RESERVATION_URL}
            />
            <NoteBubble className='has_gap'>
              l&apos;E-Consultation n&apos;est pas une consultation
              d&apos;avocat. C&apos;est un entretien de qualification avec un
              juriste de l&apos;équipe Qanoune, qui déclenche ensuite votre
              orientation automatique vers le cabinet adapté.
            </NoteBubble>
          </div>

          <div id='orientation' className='es_block'>
            <ComingSoon>
              <ServiceBlock
                service={ORIENTATION}
                icon={LuBot}
                eyebrow='Mise en relation par matching'
                cta="Lancer le chatbot d'orientation"
                ctaHref={ORDER_URL}
                detailHref={ORDER_URL}
              />
            </ComingSoon>
          </div>

          <div id='contractek' className='es_block'>
            <ComingSoon>
              <ServiceBlock
                service={CONTRACTEK}
                icon={LuFileSignature}
                eyebrow="Modèles de contrats prêts à l'emploi"
                cta='Ouvrir le catalogue Contratèque'
                ctaHref={ORDER_URL}
                detailHref={ORDER_URL}
              />
            </ComingSoon>
          </div>
        </section>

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
              <Link href={ORDER_URL}>
                <a className='qa_btn is_secondary'>Vérifier mon éligibilité</a>
              </Link>
            </div>
          </ComingSoon>
        </section>

        <section id='faq' className='es_faq'>
          <h2>Questions fréquentes</h2>
          <Accordion items={FAQ.map(([q, a]) => ({ label: q, content: a }))} />
          <div className='es_faq_ask'>
            <button
              type='button'
              className='qa_btn is_outline'
              onClick={openChat}
            >
              Poser une question à l’assistante
            </button>
          </div>
        </section>

        <TestimonialsCta />
      </div>
    </>
  )
}

export default Page
