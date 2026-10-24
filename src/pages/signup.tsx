import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import React, { useState } from 'react'
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu'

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
import OfferChooser from '@/components/Checkout/OfferChooser'
import { checkoutHref, planSlugFromQuery } from '@/components/Checkout/planSlug'
import RegistrationSteps from '@/components/Checkout/RegistrationSteps'
import Layout from '@/Layouts/Layout'

type Props = { plans: Product[]; failed: boolean }

/**
 * Where a cabinet starts joining: choose the offer, then pay.
 *
 * On top, plain cards to choose from; below, each plan in full. Either way the
 * choice goes straight to the payment page — the account details, the profile and
 * the e-mail confirmation follow the payment, not the other way round.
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
        <title>Rejoindre Qanoune</title>
        <meta property='og:title' content='Rejoindre Qanoune' />
        <meta
          property='og:description'
          content='Inscription pour les professionnels du droit et du chiffre'
          key='ogDescription'
        />
      </Head>

      <div className='ob_page'>
        <section className='ob_hero'>
          <div className='ob_hero_inner'>
            <Link href='/adhesion'>
              <a className='ob_back'>
                <LuArrowLeft
                  style={{ display: 'inline', verticalAlign: '-2px' }}
                />{' '}
                Les plans d&apos;adhésion
              </a>
            </Link>
            <h1>
              Créer votre <span className='ob_hl'>espace en ligne</span>
            </h1>
            <p>
              Rejoignez notre réseau international de cabinets. Choisissez votre
              offre, réglez-la, puis complétez le profil de votre cabinet.
            </p>
          </div>
        </section>

        <div className='co_wrap'>
          <div className='co_steps_card ob_card'>
            <RegistrationSteps current={0} />
            <h2 className='co_h'>Choisissez votre offre</h2>
            {failed && (
              <p className='ob_alert' role='alert'>
                Les offres n’ont pas pu être chargées. Réessayez dans un
                instant.
              </p>
            )}
            <OfferChooser plans={plans} />
          </div>
        </div>

        <section id='plans' className='pl_section co_details'>
          <h2 className='co_details_title'>Le détail des offres</h2>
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
                    <Link href={checkoutHref(plan.slug)}>
                      <a className='qa_btn is_primary is_full pl_cta'>
                        {content.cta} <LuArrowRight />
                      </a>
                    </Link>
                  }
                />
              )
            })}
          </div>
        </section>
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  query,
}) => {
  // An older link names the offer already: it goes straight to the payment.
  const chosen = planSlugFromQuery(query.plan)
  if (chosen) {
    return {
      redirect: { destination: checkoutHref(chosen), permanent: false },
    }
  }

  try {
    const result = await api.getProducts({ market: AccountType.PRO })
    const plans = sortPlans(
      result.items.filter((item) =>
        (PLAN_ORDER as readonly string[]).includes(item.slug),
      ),
    ).map((plan) => ({
      ...plan,
      displayName: planName(plan.slug, plan.displayName),
    }))
    return {
      props: { plans: JSON.parse(JSON.stringify(plans)), failed: false },
    }
  } catch {
    return { props: { plans: [], failed: true } }
  }
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
      bgClass='blue_background'
    >
      {page}
    </Layout>
  )
}

export default Page
