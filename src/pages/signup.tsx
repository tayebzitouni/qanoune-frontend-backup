import type { GetServerSideProps } from 'next'

import { planSlugFromQuery } from '@/components/Checkout/planSlug'

/**
 * Joining starts on the plans page now: the form comes first, with the plan
 * chosen in it. An older link — to /signup, or to /signup?plan=… — leads there.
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
