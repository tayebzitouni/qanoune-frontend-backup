import type { GetServerSideProps } from 'next'

/**
 * There is one registration for every plan, so the old payment summary is gone:
 * its address leads to the registration with the plan chosen.
 */
export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const plan = typeof query.plan === 'string' ? query.plan : ''
  return {
    redirect: {
      destination: plan
        ? `/signup?plan=${encodeURIComponent(plan)}`
        : '/signup',
      permanent: false,
    },
  }
}

const Redirected = () => null
export default Redirected
