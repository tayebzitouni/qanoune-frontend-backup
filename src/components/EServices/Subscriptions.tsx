import Link from 'next/link'
import React from 'react'
import { LuArrowRight, LuCheck, LuUsers } from 'react-icons/lu'

import { FORFAITS, ORDER_URL } from './data'

/**
 * "Forfaits particuliers et entreprises": the three plan cards on a soft band,
 * from the current Qanoune Connect design (#abonnements).
 *
 * Only Qanoune Perso can be bought: it is the published "Abonnement
 * Particulier" plan, ordered through /offre-de-service. Start and Business are
 * shown but their button is disabled — the matching plans are unpublished in
 * the backend, and a live button would lead to a funnel that cannot sell them.
 */
const Subscriptions = () => (
  <section id='abonnements' className='es_subs'>
    <div className='es_wide'>
      <span className='es_eyebrow'>
        <LuUsers /> Forfaits particuliers et entreprises
      </span>

      <h2 className='es_subs_title'>Des forfaits adaptés à chaque besoin</h2>
      <p className='es_subs_lead'>
        Qanoune Perso, Qanoune Start ou Qanoune Business : choisissez le niveau
        d&apos;accompagnement adapté à votre situation.
      </p>

      <div className='es_subs_grid'>
        {FORFAITS.map((f) => (
          <article className='es_plan' id={f.slug} key={f.slug}>
            <div className='es_plan_head'>
              <p>{f.nom}</p>
              <span>{f.cible}</span>
            </div>

            <div className='es_plan_badge_wrap'>
              <div className='es_plan_badge'>
                <span>
                  {f.from && <span className='es_plan_from'>à partir de</span>}
                  <span className='es_plan_price'>{f.prix}</span>
                  <span className='es_plan_local'>{f.prixLocal}</span>
                  <span className='es_plan_note'>{f.periode}</span>
                </span>
              </div>
            </div>

            <p className='es_plan_hook'>
              <span>{f.accroche}</span>
            </p>

            <ul className='es_plan_list'>
              {f.inclus.map((line) => (
                <li key={line}>
                  <LuCheck />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className='es_plan_foot'>
              {f.available ? (
                <Link href={ORDER_URL}>
                  <a className='qa_btn is_gold is_full'>
                    {f.cta} <LuArrowRight />
                  </a>
                </Link>
              ) : (
                <>
                  <button
                    type='button'
                    className='qa_btn is_gold is_full'
                    disabled
                  >
                    {f.cta} <LuArrowRight />
                  </button>
                  <p className='es_plan_soon'>Bientôt disponible</p>
                </>
              )}
              {f.mention && <p className='es_plan_mention'>{f.mention}</p>}
            </div>

            {f.engagement && (
              <span className='es_plan_ribbon' aria-hidden='true'>
                <span>{f.engagement}</span>
              </span>
            )}
          </article>
        ))}
      </div>
    </div>
  </section>
)

export default Subscriptions
