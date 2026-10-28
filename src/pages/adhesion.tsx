import { GetServerSideProps } from 'next'
import Head from 'next/head'
import React from 'react'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { Partner } from '@/api/models/partner'
import { Product } from '@/api/models/product'
import AdhesionPage from '@/components/Adhesion/lv/AdhesionPage'
import { PLAN_ORDER, planName, sortPlans } from '@/components/Adhesion/plans'
import { planSlugFromQuery } from '@/components/Checkout/planSlug'
import Layout from '@/Layouts/Layout'

type Props = {
  plans: Product[]
  failed: boolean
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  skills: FlatSkill[]
  partners: Partner[]
  planInitial: string | null
}

/**
 * Les plans d'adhésion des cabinets, exactly as the Qanoune Connect design draws
 * them: the sign-up form first, then the three plans.
 *
 * Wording, benefits and layout are the design's; what a plan costs and what can be
 * bought come from the catalogue. Every cabinet fills in the form first and starts
 * on the free Access term; the plan it chose decides what comes next — nothing for
 * Access, the payment page for Access Plus, a meeting with the team for Suits.
 */
const Page = ({
  plans,
  failed,
  countries,
  cities,
  professions,
  skills,
  partners,
  planInitial,
}: Props) => (
  <>
    <Head>
      <title>
        Plans d&apos;adhésion pour les cabinets partenaires | Qanoune
      </title>
      <meta
        name='description'
        content="Trois plans d'adhésion — Access, Access Plus et Suits — pour les avocats, notaires, huissiers, experts-comptables et commissaires aux comptes."
      />
      <meta
        property='og:title'
        content="Trois plans d'adhésion cabinets | Qanoune"
      />
      <meta
        property='og:description'
        content="Trois plans d'adhésion pour les cabinets Euro-Maghreb."
      />
    </Head>
    {failed ? (
      <p role='alert' style={{ padding: '120px 24px', textAlign: 'center' }}>
        Les plans n’ont pas pu être chargés. Réessayez dans un instant.
      </p>
    ) : (
      <AdhesionPage
        plans={plans}
        countries={countries}
        cities={cities}
        professions={professions}
        skills={skills}
        partners={partners}
        planInitial={planInitial}
      />
    )}
  </>
)

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export const getServerSideProps: GetServerSideProps<Props> = async ({
  query,
}) => {
  const requested = planSlugFromQuery(query.plan)
  const planInitial =
    requested && (PLAN_ORDER as readonly string[]).includes(requested)
      ? requested
      : null

  try {
    const [products, geography, jobs, partners] = await Promise.all([
      api.getProducts({ market: AccountType.PRO }),
      api.getCountries(),
      api.getProfessions(),
      // The partners are decoration: a failure here must not take the page down.
      api.getPartners().catch(() => [] as Partner[]),
    ])
    const plans = sortPlans(
      products.items.filter((item) =>
        (PLAN_ORDER as readonly string[]).includes(item.slug),
      ),
    ).map((plan) => ({
      ...plan,
      // The page shows the design's names, whatever the catalogue calls them.
      displayName: planName(plan.slug, plan.displayName),
    }))
    return {
      props: JSON.parse(
        JSON.stringify({
          plans,
          failed: false,
          countries: geography.countries,
          cities: geography.cities,
          professions: jobs.professions,
          skills: jobs.skills,
          partners,
          planInitial,
        }),
      ),
    }
  } catch {
    return {
      props: {
        plans: [],
        failed: true,
        countries: [],
        cities: [],
        professions: [],
        skills: [],
        partners: [],
        planInitial,
      },
    }
  }
}

export default Page
