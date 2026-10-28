import Link from 'next/link'
import React from 'react'
import { LuArrowRight, LuCheck, LuUsers } from 'react-icons/lu'

import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import ComingSoon from '@/components/Qanoune/ComingSoon'

import { ORDER_URL } from './data'

/**
 * "Forfaits particuliers et entreprises": the three plan cards on a soft band,
 * from the current Qanoune Connect design (#abonnements).
 *
 * Qanoune Perso opens the real ordering funnel; Start and Business are veiled as
 * « bientôt disponible ». The API catalogue remains the authority on whether
 * a plan can actually be purchased.
 */
const planSlug = {
  perso: 'abonnement-particulier',
  start: 'abonnement-start-up',
  business: 'abonnement-entreprises-pme-mpi-tpe',
} as const

const Subscriptions = () => {
  const { forfaits: FORFAITS } = useCatalogue()
  return (
    <section id='abonnements' className='es_subs'>
      <div className='es_wide'>
        <span className='es_eyebrow'>
          <LuUsers /> Forfaits particuliers et entreprises
        </span>

        <h2 className='es_subs_title'>Des forfaits adaptés à chaque besoin</h2>
        <p className='es_subs_lead'>
          Qanoune Perso, Qanoune Start ou Qanoune Business : choisissez le
          niveau d&apos;accompagnement adapté à votre situation.
        </p>

        <div className='es_subs_grid'>
          {FORFAITS.map((f) => {
            const card = (
              <article className='es_plan' id={f.slug}>
                <div className='es_plan_head'>
                  <p>{f.nom}</p>
                  <span>{f.cible}</span>
                </div>

                <div className='es_plan_badge_wrap'>
                  <div className='es_plan_badge'>
                    <span>
                      {f.from && (
                        <span className='es_plan_from'>à partir de</span>
                      )}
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
                  <Link href={`${ORDER_URL}?plan=${planSlug[f.slug]}`}>
                    <a className='qa_btn is_gold is_full'>
                      {f.cta} <LuArrowRight />
                    </a>
                  </Link>
                  {f.mention && <p className='es_plan_mention'>{f.mention}</p>}
                </div>

                {f.engagement && (
                  <span className='es_plan_ribbon' aria-hidden='true'>
                    <span>{f.engagement}</span>
                  </span>
                )}
              </article>
            )

            // A forfait that is not on sale is veiled like the Contratèque: blurred
            // behind a label, and unreachable (see ComingSoon).
            return (
              <div className='es_subs_slot' key={f.slug}>
                {f.available ? card : <ComingSoon>{card}</ComingSoon>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Subscriptions
