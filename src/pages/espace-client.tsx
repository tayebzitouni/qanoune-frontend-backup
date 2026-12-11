import type { GetServerSideProps } from 'next'

export const getServerSideProps: GetServerSideProps = async ({
  resolvedUrl,
}) => {
  const search = new URL(resolvedUrl, 'http://localhost').search
  return { redirect: { destination: `/mon-espace${search}`, permanent: true } }
}

export default function LegacyClientSpace() {
  return null
}
