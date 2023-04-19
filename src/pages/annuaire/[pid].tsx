import Head from 'next/head'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'

import api from '@/api'
import { Listing } from '@/api/models/listing'
import ListingPage from '@/components/Directory/DirectoryPage'
import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'


type Props = {
  listing: Listing,
  url: string
}

const Page = ({ listing, url }: Props) => {
  const {
    avatar,
    avatarUrl,
  } = listing
  const imageUrl = avatar ? avatar.url : avatarUrl
  return (
    <>
      <Head>
        <meta property='twitter:url' content={url} />
        <meta property='og:url' content={url} />
        <meta property='og:description' content='Professionnel' />
        <meta property='twitter:description' content='Professionnel' />
        <meta property='twitter:image' content={imageUrl} />
        <meta property='og:image' content={imageUrl} />
      </Head>
      <h1 style={{ display: 'none' }}>Annuaires Professionnel</h1>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Détails du profile'
      />
      <ListingPage listing={listing} />
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ params, resolvedUrl }) => {
  const pid = params.pid as string
  try {
    const listing = await api.getListing(pid)
    const url = `${process.env.NEXT_PUBLIC_HOSTNAME}${resolvedUrl}`
    return { props: { listing, url } }
  } catch (error) {
    return { notFound: true }
  }
}

Page.getLayout = (page) => {
  return (
    <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
      {page}
    </Layout>
  )
}

export default Page
