import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React from 'react'
import { LuCompass, LuGlobe, LuHeartHandshake } from 'react-icons/lu'

import AdvantagesCards from '@/components/Accueil/AdvantagesCards'
import { PAYS_COUVERTS } from '@/components/EServices/data'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import NoteBubble from '@/components/Qanoune/NoteBubble'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'

/*
 * Qui sommes-nous.
 *
 * Laid out like the Qanoune Connect presentation page, but every sentence is
 * existing Qanoun copy: the tagline is the previous footer's, the three points
 * are the home page's "Pourquoi Qanoune ?" section, the three advantages are
 * the home page's, and the note is the e-services one. The design's figures
 * (professionals, countries, response time), values, team and partner claims
 * have no verified source here, so they are not included.
 */
const WHY = [
  {
    Icon: LuHeartHandshake,
    lead: 'Un accès',
    text: 'à des prestations juridiques et comptables de qualité.',
  },
  {
    Icon: LuGlobe,
    lead: 'Une assistance',
    text: 'et un accompagnement 360, sans vous déplacer.',
  },
  {
    Icon: LuCompass,
    lead: 'Une orientation',
    text: 'et mise en relation vers le professionnel du droit ou du chiffre le mieux adapté.',
  },
]

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>Qui sommes-nous | Qanoune</title>
        <meta
          name='description'
          content='Qanoune, premier cabinet digital Euro-Maghreb dédié à l’accompagnement et à la mise en relation des justiciables avec les professionnels du droit et du chiffre.'
        />
        <meta property='og:title' content='Qui sommes-nous | Qanoune' />
        <meta property='og:type' content='website' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>

      <div className='ac_page'>
        <section className='la_hero'>
          <div className='la_hero_inner'>
            <p className='la_countries'>
              {PAYS_COUVERTS.map((c) => (
                <span key={c}>
                  <img src={flagSrc(c)} alt={`Drapeau ${c}`} loading='lazy' />{' '}
                  {c}
                </span>
              ))}
            </p>
            <h1>
              <span className='la_hl'>
                <span>Qui sommes-nous</span>
              </span>{' '}
              ?
            </h1>
            <p className='la_lead'>
              Premier Cabinet Digital Euro-Maghreb, dédié spécifiquement à
              l’accompagnement et à la mise en relation des justiciables avec
              les professionnels du droit et du chiffre. Bienvenue dans le droit
              3.0
            </p>
            <div className='la_links'>
              <Link href='/annuaire'>
                <a>Trouver un professionnel</a>
              </Link>
              <Link href='/service'>
                <a>Découvrir nos e-services</a>
              </Link>
            </div>
          </div>
        </section>

        <section className='ac_wrap ac_section'>
          <h2 className='ac_h2'>Pourquoi Qanoune ?</h2>
          <p className='ac_lede'>
            Une <b>LegalTech 100&nbsp;% digitale</b>
          </p>
          <div className='ac_cards3'>
            {WHY.map(({ Icon, lead, text }) => (
              <div className='ac_card ac_adv' key={lead}>
                <span className='pr_icon'>
                  <Icon aria-hidden='true' />
                </span>
                <h3>{lead}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <AdvantagesCards />

        <section className='ac_wrap pr_note'>
          <NoteBubble>
            L’E-Consultation n’est pas une consultation d’avocat. C’est un
            entretien de qualification avec un juriste de l’équipe Qanoune, qui
            déclenche ensuite votre orientation automatique vers le cabinet
            adapté.
          </NoteBubble>
        </section>

        <section className='ac_adhesion'>
          <div className='ac_adhesion_inner'>
            <h2 className='ac_h2 is_light'>Travaillons ensemble</h2>
            <p>
              Vous êtes un justiciable, une entreprise ou un cabinet ? Rejoignez
              la plateforme.
            </p>
            <Link href='/signup'>
              <a className='ac_adhesion_btn'>Référencer mon cabinet</a>
            </Link>
          </div>
        </section>

        <TestimonialsCta />
      </div>
    </>
  )
}

export default Page
