import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import React, { useState } from 'react'
import {
  LuArrowDown,
  LuArrowRight,
  LuCheck,
  LuChevronDown,
} from 'react-icons/lu'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { Product } from '@/api/models/product'
import { planPriceDisplay } from '@/api/planPricing'
import {
  PLAN_CONTENT,
  PLAN_ORDER,
  planName,
  sortPlans,
} from '@/components/Adhesion/plans'
import Layout from '@/Layouts/Layout'

type Props = { plans: Product[]; failed: boolean }

const PROFESSIONS = [
  'Avocat',
  'Notaire',
  'Huissier de justice',
  'Expert-comptable',
  'Commissaire aux comptes',
]

const VISIBLE_BENEFITS = 4

/** Access and Access Plus go to the payment summary; Suits to its application. */
const ctaHref = (slug: string): string =>
  slug === 'plan-suits'
    ? `/signup?plan=${slug}`
    : `/adhesion/paiement?plan=${slug}&periodicite=annuel`

/**
 * Les plans d'adhésion des cabinets, from the Qanoune Connect design.
 *
 * Wording and benefits are the design's (components/Adhesion/plans); what can be
 * bought comes from the catalogue. Access and Access Plus lead to the payment
 * summary, where the rhythm is chosen and the terms accepted before the account
 * details; Suits is a validated plan and goes straight to its application.
 */
const Page = ({ plans, failed }: Props) => {
  const [open, setOpen] = useState<string[]>([])
  const toggle = (slug: string) =>
    setOpen((current) =>
      current.includes(slug)
        ? current.filter((entry) => entry !== slug)
        : [...current, slug],
    )

  return (
    <>
      <Head>
        <title>
          Plans d&apos;adhésion pour les cabinets partenaires | Qanoune
        </title>
        <meta
          name='description'
          content="Trois plans d'adhésion — Access, Access Plus et Suits — pour les avocats, notaires, huissiers, experts-comptables et commissaires aux comptes."
        />
      </Head>

      <div className='pl_page'>
        <section className='pl_hero'>
          <div className='pl_hero_inner'>
            <p className='pl_hero_kicker'>Bienvenue !</p>
            <h1>
              Trois plans d&apos;adhésion pour les professionnels du droit et du
              chiffre
            </h1>
            <p className='pl_hero_lead'>
              L&apos;inscription est strictement réservée à cette catégorie.
            </p>
            <ul className='pl_pros'>
              {PROFESSIONS.map((profession) => (
                <li key={profession}>{profession}</li>
              ))}
            </ul>
            <a
              href='#plans'
              className='pl_hero_arrow'
              aria-label="Voir les plans d'adhésion"
            >
              <LuArrowDown />
            </a>
          </div>
        </section>

        <section id='plans' className='pl_section'>
          {failed && (
            <p className='pl_error'>
              Les plans n’ont pas pu être chargés. Réessayez dans un instant.
            </p>
          )}

          <div className='pl_grid'>
            {plans.map((plan) => {
              const content = PLAN_CONTENT[plan.slug]
              if (!content) return null
              const price = planPriceDisplay(plan)
              const expanded = open.includes(plan.slug)
              const extra = content.avantages.slice(VISIBLE_BENEFITS)
              return (
                <article
                  key={plan.slug}
                  id={`plan-${plan.slug}`}
                  className={`pl_card${content.vedette ? ' is_featured' : ''}`}
                >
                  <div className='pl_card_head'>
                    <h2>{content.nom}</h2>
                  </div>
                  <div className='pl_bubble_wrap'>
                    <div className='pl_bubble'>
                      <span className='pl_bubble_main'>{price.main}</span>
                      {price.sub && (
                        <span className='pl_bubble_sub'>{price.sub}</span>
                      )}
                    </div>
                  </div>

                  <div className='pl_card_body'>
                    <div className='pl_text'>
                      <p className='pl_hook'>{content.accroche}</p>
                      {price.detail && (
                        <p className='pl_price_detail'>{price.detail}</p>
                      )}
                      {content.intro && (
                        <p className='pl_intro'>{content.intro}</p>
                      )}
                    </div>

                    <ul className='pl_list'>
                      {content.avantages
                        .slice(0, VISIBLE_BENEFITS)
                        .map((line) => (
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
                      {content.note && (
                        <p className='pl_note'>{content.note}</p>
                      )}
                    </div>

                    <div className='pl_foot'>
                      <button
                        type='button'
                        className='pl_toggle'
                        aria-expanded={expanded}
                        aria-controls={`details-${plan.slug}`}
                        onClick={() => toggle(plan.slug)}
                      >
                        {expanded
                          ? 'Réduire les détails'
                          : 'Voir tous les détails'}
                        <LuChevronDown
                          className={expanded ? 'is_open' : ''}
                          aria-hidden='true'
                        />
                      </button>
                      <Link href={ctaHref(plan.slug)}>
                        <a className='qa_btn is_primary is_full pl_cta'>
                          {content.cta} <LuArrowRight />
                        </a>
                      </Link>
                    </div>
                  </div>

                  <span className='pl_ribbon' aria-hidden='true'>
                    {content.ruban}
                  </span>
                </article>
              )
            })}
          </div>

          <p className='pl_footnote'>
            Les équivalents en dinars (DZD) sont indicatifs, sauf pour les
            professionnels basés en Algérie, qui règlent l’année en dinars. Le
            moyen de paiement est déterminé selon votre pays.
          </p>
        </section>
      </div>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  try {
    const result = await api.getProducts({ market: AccountType.PRO })
    const plans = sortPlans(
      result.items.filter((item) =>
        (PLAN_ORDER as readonly string[]).includes(item.slug),
      ),
    ).map((plan) => ({
      ...plan,
      // The page shows the design's names, whatever the catalogue calls them.
      displayName: planName(plan.slug, plan.displayName),
    }))
    return {
      props: { plans: JSON.parse(JSON.stringify(plans)), failed: false },
    }
  } catch {
    return { props: { plans: [], failed: true } }
  }
}

export default Page
