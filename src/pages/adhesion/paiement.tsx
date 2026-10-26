import type { GetServerSideProps } from 'next'

import { planSlugFromQuery } from '@/components/Checkout/planSlug'

/**
 * An old address for the payment: it leads to the plans page (the form first),
 * with the plan chosen when the link named one.
 */
export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const plan = planSlugFromQuery(query.plan)
  return {
    redirect: {
      destination: `/adhesion${
        plan ? `?plan=${encodeURIComponent(plan)}` : ''
      }#inscription`,
      permanent: false,
    },
  }
}

const Redirected = () => null
export default Redirected
