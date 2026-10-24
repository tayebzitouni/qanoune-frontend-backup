import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import React, { useState } from 'react'
import { LuArrowDown, LuArrowRight } from 'react-icons/lu'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { Product } from '@/api/models/product'
import PlanCard from '@/components/Adhesion/PlanCard'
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

/** Every plan leads to the one registration, with that plan already chosen. */
const ctaHref = (slug: string): string => `/signup?plan=${slug}`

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
              return (
                <PlanCard
                  key={plan.slug}
                  plan={plan}
                  expanded={open.includes(plan.slug)}
                  onToggle={() => toggle(plan.slug)}
                  action={
                    <Link href={ctaHref(plan.slug)}>
                      <a className='qa_btn is_primary is_full pl_cta'>
                        {content.cta} <LuArrowRight />
                      </a>
                    </Link>
                  }
                />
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
