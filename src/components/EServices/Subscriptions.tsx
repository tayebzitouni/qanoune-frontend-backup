import Link from 'next/link'
import React from 'react'
import { LuArrowRight, LuMinus, LuUsers } from 'react-icons/lu'

import ComingSoon from '@/components/Qanoune/ComingSoon'

import Accordion from './Accordion'
import {
  ABONNEMENTS,
  COMPARATIF,
  ORDER_URL,
  SHOW_COMPARISON_TABLE,
} from './data'

/**
 * "Abonnements" band: three subscription cards over a comparison table.
 * Ported from the export's #abonnements section (routes/e-services.index.tsx).
 */
const Subscriptions = () => (
  <section id='abonnements' className='es_subs'>
    <div className='es_wide'>
      <span className='es_eyebrow'>
        <LuUsers /> Abonnements — secrétariat juridique externalisé
      </span>

      <h2 className='es_subs_title'>
        Externalisez vos formalités administratives et juridiques
      </h2>
      <p className='es_subs_lead'>
        Startups, TPE-PME et particuliers confient la gestion de leurs
        formalités à un juriste externalisé de l&apos;équipe Qanoune, joignable
        par messagerie, avec accès Contratèque et créneaux de téléconsultation
        inclus.
      </p>

      <p className='es_subs_tagline'>
        Qanoune, c&apos;est aussi un suivi continu…{' '}
        <span>Essayez nos formules</span>
      </p>
      <span className='es_subs_rule' aria-hidden='true' />

      <ComingSoon className='is_tall'>
        <div className='es_subs_grid'>
          {ABONNEMENTS.map((s) => (
            <article className='es_plan' key={s.slug}>
              <div className='es_plan_head'>
                <p>{s.nom}</p>
              </div>

              <div className='es_plan_badge_wrap'>
                <div className='es_plan_badge'>
                  <span>
                    {s.prix.startsWith('à partir de') && (
                      <span className='es_plan_from'>à partir de</span>
                    )}
                    <span className='es_plan_price'>
                      {s.prix.replace('à partir de ', '')}
                    </span>
                    <span className='es_plan_note'>{s.prixNote}</span>
                  </span>
                </div>
              </div>

              <Accordion
                className='es_plan_acc'
                variant='gold'
                items={(s.themes ?? []).map(([titre, detail]) => ({
                  label: titre,
                  content: detail,
                }))}
              />

              <div className='es_plan_foot'>
                <Link href={ORDER_URL}>
                  <a className='qa_btn is_gold is_full'>
                    J&apos;y souscris <LuArrowRight />
                  </a>
                </Link>
                {s.mention && <p className='es_plan_mention'>{s.mention}</p>}
              </div>

              {s.engagement && (
                <span className='es_plan_ribbon' aria-hidden='true'>
                  <span>{s.engagement}</span>
                </span>
              )}
            </article>
          ))}
        </div>
      </ComingSoon>

      {SHOW_COMPARISON_TABLE && (
        <div className='es_table_wrap'>
          <table className='es_table'>
            <thead>
              <tr>
                <th className='es_table_label_col'>Prestation</th>
                {ABONNEMENTS.map((s) => (
                  <th key={s.slug}>{s.nom}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARATIF.map(([label, ...vals]) => (
                <tr key={label}>
                  <td className='es_table_label'>{label}</td>
                  {vals.map((v, i) => (
                    <td key={i} className='es_table_val'>
                      {v === '—' ? <LuMinus className='es_table_dash' /> : v}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className='es_table_label'>Tarif</td>
                {ABONNEMENTS.map((s) => (
                  <td key={s.slug} className='es_table_price'>
                    {s.prix} <span>{s.prixNote}</span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  </section>
)

export default Subscriptions
