import React from 'react'
import { LuCheck, LuChevronDown } from 'react-icons/lu'

import { Product } from '@/api/models/product'
import { professionalCardPrice } from '@/api/planPricing'

import { PLAN_CONTENT } from './plans'

const VISIBLE_BENEFITS = 4

type Props = {
  plan: Product
  expanded: boolean
  onToggle: () => void
  /** The call to action under the card: a link on /adhesion, a button in the registration. */
  action: React.ReactNode
  /** Highlights the card as the chosen one (registration). */
  selected?: boolean
}

/**
 * One professional plan, drawn once for the plans page and the registration so
 * the two can never differ: same name, wording, benefits, order and price.
 *
 * The euro price sits in the circle; the dinar price is written in the sentence
 * under the description, with how it renews. What the card says about money is
 * read from the plan, so an edit in the admin changes it everywhere.
 */
const PlanCard = ({ plan, expanded, onToggle, action, selected }: Props) => {
  const content = PLAN_CONTENT[plan.slug]
  if (!content) return null

  const price = professionalCardPrice(plan)
  const extra = content.avantages.slice(VISIBLE_BENEFITS)

  return (
    <article
      id={`plan-${plan.slug}`}
      className={`pl_card${content.vedette ? ' is_featured' : ''}${
        selected ? ' is_selected' : ''
      }`}
    >
      <div className='pl_card_head'>
        <p className='pl_card_level'>{content.niveau}</p>
        <h2>{content.nom}</h2>
      </div>
      <div className='pl_bubble_wrap'>
        <div className='pl_bubble'>
          <span className='pl_bubble_main'>{price.main}</span>
          {price.sub && <span className='pl_bubble_sub'>{price.sub}</span>}
          {price.period && (
            <span className='pl_bubble_sub'>{price.period}</span>
          )}
        </div>
      </div>

      <div className='pl_card_body'>
        <div className='pl_text'>
          <p className='pl_hook'>{content.accroche}</p>
          {price.detail && <p className='pl_price_detail'>{price.detail}</p>}
          {content.intro && <p className='pl_intro'>{content.intro}</p>}
        </div>

        <ul className='pl_list'>
          {content.avantages.slice(0, VISIBLE_BENEFITS).map((line) => (
            <li key={line}>
              <LuCheck aria-hidden='true' />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div
          id={`details-${plan.slug}`}
          className='pl_details'
          hidden={!expanded}
        >
          {extra.length > 0 && (
            <ul className='pl_list'>
              {extra.map((line) => (
                <li key={line}>
                  <LuCheck aria-hidden='true' />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
          <p className='pl_sub_title'>Pour qui ?</p>
          <ul className='pl_bullets'>
            {content.cible.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {content.conditions && (
            <>
              <p className='pl_sub_title'>Conditions d’accès</p>
              <ul className='pl_bullets'>
                {content.conditions.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </>
          )}
          {content.note && <p className='pl_note'>{content.note}</p>}
        </div>

        <div className='pl_foot'>
          <button
            type='button'
            className='pl_toggle'
            aria-expanded={expanded}
            aria-controls={`details-${plan.slug}`}
            onClick={onToggle}
          >
            {expanded ? 'Réduire les détails' : 'Voir tous les détails'}
            <LuChevronDown
              className={expanded ? 'is_open' : ''}
              aria-hidden='true'
            />
          </button>
          {action}
        </div>
      </div>
    </article>
  )
}

export default PlanCard
