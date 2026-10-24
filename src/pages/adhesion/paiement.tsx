import type { GetServerSideProps } from 'next'

import { checkoutHref, planSlugFromQuery } from '@/components/Checkout/planSlug'

/**
 * The payment page lives at /paiement now: an old address leads there with the
 * plan chosen, or to the choice of an offer when there is none.
 */
export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const plan = planSlugFromQuery(query.plan)
  return {
    redirect: {
      destination: plan ? checkoutHref(plan) : '/signup',
      permanent: false,
    },
  }
}

const Redirected = () => null
export default Redirected
