import { GetServerSideProps } from 'next/types'

/*
 * The Contratèque is not open yet. Like the design, which sends /contractek to
 * LawAssis, this sends the old address to the Contratèque section of the
 * documentation page, which says it is coming soon.
 */
const Page = () => null

export const getServerSideProps: GetServerSideProps = async () => ({
  redirect: { destination: '/lawasis#contractek', permanent: false },
})

export default Page
