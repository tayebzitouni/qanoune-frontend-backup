import Head from 'next/head'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React from 'react'

import api from '@/api'
import EventPage from '@/components/Lawasis/EventPage'
import { findEventItem } from '@/components/Lawasis/eventPageRules'
import { LibraryItem, toLibraryItem } from '@/components/Lawasis/library'

type Props = { item: LibraryItem }

/*
 * /evenements/<id or slug>: the page of one event (see EventPage). Only a webinar
 * the team shows has one: a hidden event, a video or a podcast is simply not found.
 */
const Page = ({ item }: Props) => {
  const router = useRouter()
  const url = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`
  const title = `${item.title} | Événements Qanoune`
  const description = (item.subtitle || item.title).slice(0, 155)

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name='description' content={description} />
        <meta property='og:title' content={item.title} />
        <meta property='og:description' content={description} />
        <meta property='og:type' content='article' />
        <meta property='og:url' content={url} />
        <meta property='twitter:url' content={url} />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <EventPage item={item} />
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
}) => {
  try {
    const webinars = (await api.getWebinars({})).items ?? []
    const items = webinars.map((webinar) => toLibraryItem(webinar))
    const item = findEventItem(items, String(params?.key ?? ''))
    if (!item) return { notFound: true }
    // Props are serialised: nothing in an item may be undefined.
    return { props: { item: JSON.parse(JSON.stringify(item)) } }
  } catch {
    return { notFound: true }
  }
}

export default Page
