import { frenchDate } from '@/components/Space/format'

import { ContentItem, FieldSpec, Permissions } from './ContentAdmin'

/*
 * What a guide (article) looks like to whoever manages it. Shared by the admin
 * page and the cabinet's own articles section, so a status reads the same word
 * on both sides of the review.
 */

export const ARTICLE_FIELDS: FieldSpec[] = [
  { name: 'title', label: 'Titre', required: true },
  { name: 'subtitle', label: 'Sous-titre', required: true },
  { name: 'categories', label: 'Catégories', multiple: true },
  { name: 'country', label: 'Pays', required: true },
  { name: 'tags', label: 'Mots-clés', multiple: true },
]

export const describeArticle = (item: ContentItem) => {
  const published = item.status === 'PUBLISHED'
  const archived = item.status === 'ARCHIVED'
  const rejected = item.status === 'REJECTED'
  return {
    kicker:
      item.categories?.map((category) => category.displayName).join(', ') ||
      'Guide',
    meta: `${item.viewsCount ?? 0} vues · mis à jour le ${frenchDate(item.updatedAt ?? item.createdAt)}`,
    tone: published
      ? ('success' as const)
      : archived
        ? ('muted' as const)
        : rejected
          ? ('danger' as const)
          : ('warn' as const),
    badge: published
      ? 'Publié'
      : archived
        ? 'Archivé'
        : rejected
          ? 'Non retenu'
          : 'En relecture',
    published,
  }
}

/** The update needs these two flags besides the visible fields. */
export const articleExtras = (item: ContentItem): Record<string, string> => ({
  isActivated: String(item.isActivated ?? true),
  isPublished: String(!!item.isPublished),
})

export const articleStatusBody = (publish: boolean) => ({
  status: publish ? 'PUBLISHED' : 'ARCHIVED',
})

/**
 * A cabinet writes an article and the team reviews it: until the team decides,
 * and after a refusal, the back end refuses any change by the author, so the
 * screen says so instead of offering buttons that would fail.
 */
export const cabinetArticlePermissions = (item: ContentItem): Permissions => {
  const actions = { edit: false, status: false, remove: false }
  if (item.status === 'PENDING' || item.status === 'IN REVIEW')
    return {
      ...actions,
      note: 'En relecture par l’équipe Qanoune. Seule l’équipe peut maintenant le modifier ou le supprimer.',
    }
  if (item.status === 'REJECTED') {
    return {
      ...actions,
      note: 'Cet article n’a pas été retenu. Contactez l’équipe Qanoune pour demander une modification.',
    }
  }
  if (item.status === 'PUBLISHED') {
    return {
      ...actions,
      note: 'Article publié. Seule l’équipe Qanoune peut le modifier, l’archiver ou le supprimer.',
    }
  }
  return actions
}
