import Link from 'next/link'
import React from 'react'
import { LuArrowRight, LuCheck } from 'react-icons/lu'

import { RESERVATION_URL } from './data'

/*
 * The three entry panels that overlap the e-services hero, from the current
 * Qanoune Connect design: quick answer, orientation, subscriptions.
 *
 * Destinations are the real ones. The export sent both orientation buttons to
 * /orientation, which does not exist here; the E-Orientation section of this
 * page is the nearest real target. The three situation illustrations are the
 * ones drawn in the Figma "E-services" frame (vector, exported as SVG), each
 * with its speech bubble laid over it as in the export.
 */

const Bubble = ({ tag, children }: { tag: string; children: string }) => (
  <figure className='es_quick_bubble'>
    <span className='es_quick_tag'>{tag}</span>
    <blockquote>{children}</blockquote>
  </figure>
)

const Scene = ({
  src,
  kind,
  bubble,
  reverse,
}: {
  src: string
  kind: 'is_consult' | 'is_orient' | 'is_startup'
  bubble: React.ReactNode
  reverse?: boolean
}) => (
  <div className={`es_quick_scene${reverse ? ' is_reverse' : ''}`}>
    {reverse && bubble}
    <img
      className={`es_quick_illu ${kind}`}
      src={src}
      alt=''
      aria-hidden='true'
      loading='lazy'
    />
    {!reverse && bubble}
  </div>
)

const QuickAnswer = () => (
  <div className='es_quick'>
    <section className='es_quick_panel'>
      <div className='es_quick_grid'>
        <div>
          <h2>Vous recherchez une réponse rapide à votre problème ?</h2>
          <p className='es_quick_lead'>
            Qanoune vous offre un service de renseignement et d&apos;assistance
            dans vos besoins juridiques et comptables en 48 h max. Trois options
            au choix :
          </p>
          <ul className='es_quick_options'>
            <li>
              <span className='es_quick_n'>1</span>
              <span>
                Échange en <strong>visioconférence</strong> de 30 mn
              </span>
            </li>
            <li>
              <span className='es_quick_n'>2</span>
              <span>
                Conversation et réponse <strong>téléphonique</strong> de 30 mn
              </span>
            </li>
            <li>
              <span className='es_quick_n'>3</span>
              <span>
                Question simple et réponse <strong>écrite</strong>
              </span>
            </li>
          </ul>
          <Link href={RESERVATION_URL}>
            <a className='qa_btn is_primary is_lg es_quick_cta'>
              Je prends rendez-vous
            </a>
          </Link>
        </div>
        <Scene
          src='/img/service/situation-consultation.svg'
          kind='is_consult'
          reverse
          bubble={
            <Bubble tag='Demande de titre de séjour'>
              Je suis étudiant en France et je souhaite séjourner de manière
              plus durable et travailler à plein temps. Quelle est la procédure
              à suivre pour être en règle ?
            </Bubble>
          }
        />
      </div>
    </section>

    <section className='es_quick_panel'>
      <div className='es_quick_grid is_reverse'>
        <Scene
          src='/img/service/situation-orientation.svg'
          kind='is_orient'
          reverse
          bubble={
            <Bubble tag='Je conjugue mariage-divorce'>
              Je suis entrepreneur et je suis sur le point de me marier. Afin de
              préserver les intérêts de ma société et séparer le conjugal et le
              travail, dois-je faire un contrat de mariage ? Je songe à faire
              appel à un avocat spécialisé ou à un notaire, pouvez-vous
              m&apos;aider ?
            </Bubble>
          }
        />
        <div>
          <h2>Le Cabinet Digital Qanoune vous oriente</h2>
          <ul className='es_quick_arrows'>
            <li>
              <LuArrowRight />
              <span>
                Déléguez votre recherche d&apos;avocat, d&apos;expert-comptable,
                d&apos;huissier, de notaire
              </span>
            </li>
            <li>
              <LuArrowRight />
              <span>
                Trouvez <strong>le cabinet qui correspond</strong> à vos
                attentes
              </span>
            </li>
            <li>
              <LuArrowRight />
              <span>Réponse et mise en relation rapide (sous 24 h max)</span>
            </li>
          </ul>
          <div className='es_quick_actions'>
            <Link href='/orientation'>
              <a className='qa_btn is_primary is_lg'>
                Lancer l&apos;orientation
              </a>
            </Link>
            <Link href='/orientation'>
              <a className='qa_btn is_outline is_lg es_quick_alt'>
                J&apos;essaie le service «&nbsp;Suits&nbsp;»
              </a>
            </Link>
          </div>
        </div>
      </div>
    </section>

    <section className='es_quick_panel'>
      <div className='es_quick_grid'>
        <div>
          <h2>Start-up, PME et TPE</h2>
          <p className='es_quick_check'>
            <LuCheck />
            <span>
              Externalisez <strong>vos formalités</strong> administratives et
              juridiques avec nos forfaits annuels et gagnez du{' '}
              <strong>temps et de la tranquillité</strong>.
            </span>
          </p>
          <Link href='/service#abonnements'>
            <a className='qa_btn is_primary is_lg es_quick_cta'>
              J&apos;opte pour un forfait annuel
            </a>
          </Link>
        </div>
        <Scene
          src='/img/service/situation-startup.svg'
          kind='is_startup'
          reverse
          bubble={
            <Bubble tag='Formalités juridiques'>
              Je viens de recruter quelqu&apos;un et je dois élaborer le
              contrat, enregistrer sa déclaration et sa fiche de paie, je ne
              sais pas comment faire, je suis dépassé !
            </Bubble>
          }
        />
      </div>
    </section>
  </div>
)

export default QuickAnswer
