import React from 'react'

import ContentAdmin, { ContentItem } from '@/components/Admin/ContentAdmin'
import { frenchDate } from '@/components/Space/format'

const describe = (item: ContentItem) => {
  const published = !!item.isPublished
  const upcoming = item.startAt
    ? new Date(item.startAt).getTime() > Date.now()
    : false
  return {
    kicker: 'Événement',
    meta: `${item.startAt ? frenchDate(item.startAt) : 'Date à confirmer'}${upcoming ? '' : ' · passé'}`,
    tone: published
      ? upcoming
        ? ('info' as const)
        : ('muted' as const)
      : ('warn' as const),
    badge: published ? (upcoming ? 'À venir' : 'Passé') : 'Non publié',
    published,
  }
}

const Page = () => (
  <ContentAdmin
    title='Événements'
    heroTitle='Événements'
    heroSubtitle='Meet-up, webinaires, workshops et podcasts.'
    noun='Événement'
    createLabel='Nouvel événement'
    endpoint='events'
    fields={[
      { name: 'title', label: 'Titre', required: true },
      { name: 'subtitle', label: 'Sous-titre', required: true },
      { name: 'country', label: 'Pays', required: true },
      {
        name: 'startAt',
        label: 'Début',
        type: 'datetime-local',
        required: true,
      },
      { name: 'endAt', label: 'Fin', type: 'datetime-local' },
      {
        name: 'price',
        label: 'Prix (0 si gratuit)',
        type: 'number',
        required: true,
      },
      { name: 'videoUrl', label: 'Lien de la vidéo', type: 'url' },
      { name: 'calendlyEvent', label: 'Lien d’inscription', type: 'url' },
      { name: 'tags', label: 'Mots-clés', multiple: true },
    ]}
    describe={describe}
    statusBody={(publish) => ({ status: publish ? 'PUBLISHED' : 'ARCHIVED' })}
    hint='Un événement publié apparaît aussitôt sur le site.'
  />
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
