import Head from 'next/head'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React from 'react'

import api from '@/api'
import LawasisPage from '@/components/Lawasis/LawasisPage'
import { LibraryItem, toLibraryItem } from '@/components/Lawasis/library'

type Props = {
  library: LibraryItem[]
}

const Page = ({ library }: Props) => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>LawAssis : guides, webinaires et vidéos | Qanoune</title>
        <meta
          name='description'
          content='LawAssis, la documentation Qanoune : guides juridiques de sources publiques, webinaires, vidéos et podcasts. La Contratèque arrive bientôt.'
        />
        <meta
          property='og:title'
          content='LawAssis, la documentation Qanoune'
        />
        <meta property='og:type' content='website' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <LawasisPage library={library} />
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  // The library is secondary: if the call fails the guides still show.
  let library: LibraryItem[] = []
  try {
    const webinars = (await api.getWebinars({})).items ?? []
    library = webinars.map((webinar) => toLibraryItem(webinar))
  } catch {
    library = []
  }

  // Props are serialised: nothing in an item may be undefined.
  return { props: { library: JSON.parse(JSON.stringify(library)) } }
}

export default Page
