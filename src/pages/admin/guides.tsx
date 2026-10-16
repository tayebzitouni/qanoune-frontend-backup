import React from 'react'

import ContentAdmin, { ContentItem } from '@/components/Admin/ContentAdmin'
import { frenchDate } from '@/components/Space/format'

const describe = (item: ContentItem) => {
  const published = item.status === 'PUBLISHED'
  const archived = item.status === 'ARCHIVED' || item.status === 'REJECTED'
  return {
    kicker:
      item.categories?.map((category) => category.displayName).join(', ') ||
      'Guide',
    meta: `${item.viewsCount ?? 0} vues · mis à jour le ${frenchDate(item.updatedAt ?? item.createdAt)}`,
    tone: published
      ? ('success' as const)
      : archived
        ? ('muted' as const)
        : ('warn' as const),
    badge: published ? 'Publié' : archived ? 'Archivé' : 'En relecture',
    published,
  }
}

const Page = () => (
  <ContentAdmin
    title='Guides'
    heroTitle='Guides LawAssis'
    heroSubtitle='Rédigez, publiez et suivez la lecture des guides.'
    noun='Guide'
    createLabel='Nouveau guide'
    endpoint='articles'
    fields={[
      { name: 'title', label: 'Titre', required: true },
      { name: 'subtitle', label: 'Sous-titre', required: true },
      { name: 'categories', label: 'Catégories', multiple: true },
      { name: 'country', label: 'Pays', required: true },
      { name: 'tags', label: 'Mots-clés', multiple: true },
    ]}
    describe={describe}
    statusBody={(publish) => ({ status: publish ? 'PUBLISHED' : 'ARCHIVED' })}
  />
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
