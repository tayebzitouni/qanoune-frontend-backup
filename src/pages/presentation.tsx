import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React from 'react'
import {
  LuArrowRight,
  LuHeartHandshake,
  LuLandmark,
  LuLightbulb,
  LuScale,
  LuShieldCheck,
  LuSparkles,
  LuUsers,
} from 'react-icons/lu'

import api from '@/api'
import { PAYS_COUVERTS } from '@/components/EServices/data'
import NoteBubble from '@/components/Qanoune/NoteBubble'

/*
 * Qui sommes-nous.
 *
 * Follows the current Qanoune Connect presentation page: quote hero with the
 * figures band, mission + "ce qui nous distingue", values, team and network,
 * closing call to action.
 *
 * Differences from the design, on purpose:
 *  - The professionals figure is the real directory count from the API. The
 *    design's "+1 200" is not a number this platform can show (the directory
 *    holds far fewer listings), so the figure is dropped if the count cannot be
 *    read.
 *  - "Mauritanie" is not in the countries Qanoun serves (the list here is the
 *    e-services one, with Belgique), so it is left out of the values.
 *  - The hero and note illustrations are not imported; the text columns stay.
 *  - "Être orienté gratuitement" goes to the real E-Orientation section of
 *    /service, "Référencer mon cabinet" to /signup (the design's /adhesion).
 *
 * The mission, values, team and partner paragraphs are the design's own copy;
 * they are marketing claims to be confirmed by the team before release.
 */

type Props = {
  professionals: number | null
}

const DISTINCT = [
  "Une orientation qui croise bien plus de critères que l'annuaire : problématique, lieu, langue, budget et disponibilité.",
  'Des professionnels vérifiés auprès de leur ordre, avec un statut de réservation en ligne transparent.',
  'Des forfaits prévisibles : vous ne réglez que ce qui est annoncé, en euros ou en monnaie locale.',
  "Une couverture réellement transfrontalière pour les dossiers famille, succession, immobilier et création d'entreprise.",
]

const VALUES = [
  {
    Icon: LuScale,
    title: 'Accès pour tous',
    text: "Un premier niveau d'information juridique gratuit et des forfaits à prix connus d'avance, pour que le coût ne soit plus un frein à la défense de ses droits.",
  },
  {
    Icon: LuShieldCheck,
    title: 'Confiance et confidentialité',
    text: 'Chaque professionnel est vérifié auprès de son ordre. Échanges chiffrés, secret professionnel et conformité RGPD sur toute la plateforme.',
  },
  {
    Icon: LuLightbulb,
    title: 'Innovation utile',
    text: 'Qualification du besoin, orientation par matching, contratèque et secrétariat juridique externalisé : la technologie au service du conseil, jamais à sa place.',
  },
  {
    Icon: LuHeartHandshake,
    title: 'Proximité multi-pays',
    text: 'Une lecture des droits locaux et de la pratique de terrain en Algérie, Tunisie, Maroc, Belgique et France, avec des interlocuteurs francophones et arabophones.',
  },
]

const TEAM = [
  {
    Icon: LuUsers,
    title: 'Un réseau pluridisciplinaire',
    text: "Avocats, notaires, huissiers, experts-comptables et commissaires aux comptes, sélectionnés sur leur inscription à l'ordre et leur disponibilité.",
  },
  {
    Icon: LuSparkles,
    title: 'Une équipe interne de conseillers',
    text: "Nos conseillers assurent la e-Consultation de qualification, l'audit de documents et l'accompagnement des abonnés secrétariat juridique.",
  },
  {
    Icon: LuLandmark,
    title: 'Des partenaires institutionnels',
    text: "Nous collaborons avec des cabinets, incubateurs et organisations professionnelles pour élargir l'accès au droit dans la zone Euro-Maghreb.",
  },
]

const Hl = ({ children }: { children: string }) => (
  <span className='qa_highlight'>
    <span>{children}</span>
  </span>
)

const Page = ({ professionals }: Props) => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  const figures: [string, string][] = [
    ...(professionals
      ? ([[String(professionals), 'Professionnels référencés']] as [
          string,
          string,
        ][])
      : []),
    [String(PAYS_COUVERTS.length), 'Pays couverts'],
    ['100 %', 'Démarches en ligne'],
  ]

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

      <div className='pn_page'>
        <section className='pn_hero'>
          <div className='pn_wide'>
            <h1>
              «&nbsp;Nul ne doit ignorer la loi, <Hl>Connaître</Hl>
              <br className='pn_br' /> ses droits c&apos;est <Hl>sécuriser</Hl>{' '}
              son avenir&nbsp;»
            </h1>

            <div className='pn_hero_text'>
              <p>
                Le cabinet juridique digital <strong>Qanoune.com</strong> se
                distingue par la rapidité de la prise en charge&nbsp;: le client
                n&apos;a plus besoin de se déplacer. Nous lui simplifions
                l&apos;accès aux premières informations d&apos;orientation qui
                sont souvent les plus déterminantes pour lui.
              </p>
              <p>
                À travers nos{' '}
                <strong>e-services de conseil et d&apos;orientation</strong>,
                notre client bénéficie de l&apos;assistance dont il a
                besoin&nbsp;: il ne perd plus son temps et ses droits ne
                s&apos;engagent plus dans des{' '}
                <strong>démarches inutiles</strong> ou inconvenantes pour lui.
              </p>
              <p>
                Nos équipes œuvrent au soutien des clients particuliers et/ou
                entreprises, et les accompagnent <strong>efficacement</strong>{' '}
                dans la résolution de leurs problématiques juridiques et
                administratives. Elles sont orientées de manière personnalisée
                et rapide vers l&apos;avocat, le notaire, l&apos;huissier ou
                l&apos;expert-comptable adéquat.
              </p>
              <p>
                Notre plateforme réunit un grand réseau de professionnels de
                divers horizons et démocratise l&apos;accès —&nbsp;
                <strong>pour tous</strong>&nbsp;— à des prestations souvent
                coûteuses et inaccessibles.
              </p>
            </div>

            <div className='pn_hero_actions'>
              <Link href='/annuaire'>
                <a className='qa_btn is_gold is_lg'>
                  Trouver un professionnel <LuArrowRight />
                </a>
              </Link>
              <Link href='/service'>
                <a className='qa_btn is_lg pn_ghost'>
                  Découvrir nos e-services
                </a>
              </Link>
            </div>

            <dl className='pn_figures'>
              {figures.map(([value, label]) => (
                <div key={label}>
                  <dt>{value}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className='pn_wide pn_section'>
          <div className='pn_mission'>
            <div>
              <h2 className='pn_h2'>Notre mission</h2>
              <div className='pn_prose'>
                <p>
                  Rendre le droit lisible et actionnable pour les particuliers,
                  les entrepreneurs et les PME, quel que soit leur pays de
                  résidence ou leur budget.
                </p>
                <p>
                  Nous supprimons les démarches inutiles et les intermédiaires
                  coûteux&nbsp;: une e-Consultation de qualification permet de
                  comprendre sa situation, l&apos;E-Orientation identifie le
                  professionnel réellement adapté, et la réservation en ligne
                  fixe un tarif connu avant tout engagement.
                </p>
                <p>
                  Côté cabinets, Qanoune offre une vitrine numérique vérifiée,
                  un agenda de téléconsultation et des outils de gestion pour se
                  concentrer sur le conseil.
                </p>
              </div>
            </div>

            <div className='pn_distinct'>
              <h3>Ce qui nous distingue</h3>
              <ul>
                {DISTINCT.map((line) => (
                  <li key={line}>
                    <LuShieldCheck />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <NoteBubble className='pn_note'>
            Notre équipe ne remplace jamais votre avocat ou votre notaire&nbsp;:
            elle vous aide à qualifier votre besoin et vous met en relation avec
            le bon professionnel, au bon moment.
          </NoteBubble>
        </section>

        <section className='pn_values'>
          <div className='pn_wide'>
            <h2 className='pn_h2'>Nos valeurs</h2>
            <div className='pn_values_grid'>
              {VALUES.map(({ Icon, title, text }) => (
                <div className='pn_card' key={title}>
                  <span className='pn_icon is_square'>
                    <Icon aria-hidden='true' />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className='pn_wide pn_section'>
          <h2 className='pn_h2'>Une équipe et un réseau</h2>
          <p className='pn_sub'>
            Qanoune s&apos;appuie sur des professionnels indépendants référencés
            et sur une équipe interne qui garantit la qualité du parcours de
            bout en bout.
          </p>
          <div className='pn_team_grid'>
            {TEAM.map(({ Icon, title, text }) => (
              <div className='pn_card' key={title}>
                <span className='pn_icon'>
                  <Icon aria-hidden='true' />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className='pn_cta'>
          <div className='pn_wide'>
            <h2 className='pn_h2 is_light'>Travaillons ensemble</h2>
            <p>
              Vous êtes un justiciable, une entreprise, un cabinet ou un
              partenaire institutionnel&nbsp;? Rejoignez la plateforme.
            </p>
            <div className='pn_cta_actions'>
              <Link href='/signup'>
                <a className='qa_btn is_gold is_lg'>Référencer mon cabinet</a>
              </Link>
              <Link href='/service#orientation'>
                <a className='qa_btn is_lg pn_ghost'>
                  Être orienté gratuitement
                </a>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  // A figure read from the directory itself; if the API is down the page
  // renders without it rather than failing.
  let professionals: number | null = null
  try {
    const { count } = await api.getListings({ size: 1 })
    professionals = typeof count === 'number' && count > 0 ? count : null
  } catch {
    professionals = null
  }
  return { props: { professionals } }
}

export default Page
