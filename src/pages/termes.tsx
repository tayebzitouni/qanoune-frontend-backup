import type { GetServerSideProps } from 'next'

/** The old address of this page: kept so bookmarks and old e-mails still land. */
export const getServerSideProps: GetServerSideProps = async () => ({
  redirect: { destination: '/charte-pro', permanent: true },
})

const Redirected = () => null
export default Redirected
