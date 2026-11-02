import React from 'react'

import ContentAdmin, {
  ContentItem,
  FieldSpec,
  TypeField,
} from '@/components/Admin/ContentAdmin'
import { frenchDate } from '@/components/Space/format'

/*
 * LawAsis media, managed by type.
 *
 * The first thing asked is the kind of content; only the fields that kind needs
 * follow. There is no price and no registration link: nothing on the site is paid
 * for or registered for (the events module holds no registrations and no payment
 * refers to an event), so those fields would only mislead.
 *
 *  Webinaire        → "Voir" (the link to watch it)
 *  Vidéo            → "Voir"
 *  Podcast / audio  → "Écouter"
 */
const TYPE: TypeField = {
  name: 'mediaType',
  label: 'Type de contenu',
  options: [
    { value: 'webinar', label: 'Webinaire' },
    { value: 'video', label: 'Vidéo' },
    { value: 'podcast', label: 'Podcast / audio' },
  ],
}

const KICKER: Record<string, string> = {
  webinar: 'Webinaire',
  video: 'Vidéo',
  podcast: 'Podcast',
}

const FIELDS: FieldSpec[] = [
  // ---- common
  {
    name: 'title',
    label: 'Titre',
    required: true,
    types: ['webinar', 'video', 'podcast'],
  },
  {
    name: 'subtitle',
    label: 'Description',
    help: 'Deux ou trois phrases : c’est le texte affiché sous le titre.',
    required: true,
    types: ['webinar', 'video', 'podcast'],
  },

  // ---- webinaire
  {
    name: 'startAt',
    label: 'Date et heure du webinaire',
    type: 'datetime-local',
    required: true,
    types: ['webinar'],
  },
  {
    name: 'endAt',
    label: 'Fin (facultatif)',
    type: 'datetime-local',
    types: ['webinar'],
  },
  {
    name: 'videoUrl',
    label: 'Lien pour voir le webinaire',
    help: 'Le direct ou le replay. Sans lien, la carte n’a pas de bouton.',
    type: 'url',
    types: ['webinar'],
  },
  {
    name: 'speakerName',
    label: 'Intervenant (nom)',
    types: ['webinar'],
  },
  {
    name: 'speakerRole',
    label: 'Intervenant (fonction)',
    types: ['webinar'],
  },

  // ---- vidéo
  {
    name: 'videoUrl',
    label: 'Lien de la vidéo (YouTube…)',
    help: 'Sans image téléversée, la miniature de la vidéo est utilisée.',
    type: 'url',
    required: true,
    types: ['video'],
  },
  {
    name: 'speakerName',
    label: 'Auteur ou source',
    types: ['video'],
  },
  {
    name: 'speakerRole',
    label: 'Précision sur l’auteur (facultatif)',
    types: ['video'],
  },

  // ---- podcast / audio
  {
    name: 'videoUrl',
    label: 'Lien du podcast ou de l’audio',
    type: 'url',
    required: true,
    types: ['podcast'],
  },
  {
    name: 'speakerName',
    label: 'Auteur ou animateur',
    types: ['podcast'],
  },
  {
    name: 'speakerRole',
    label: 'Série ou fonction (facultatif)',
    types: ['podcast'],
  },

  // ---- mots-clés
  {
    name: 'tags',
    label: 'Mots-clés',
    help: 'Séparés par des virgules. Pour un podcast, « Français » ou « Arabe » indique la langue.',
    multiple: true,
    types: ['webinar', 'video', 'podcast'],
  },
]

const describe = (item: ContentItem) => {
  const published = !!item.isPublished
  const type = item.mediaType ?? 'webinar'
  const upcoming = item.startAt
    ? new Date(item.startAt).getTime() > Date.now()
    : false
  const when =
    type === 'webinar'
      ? `${item.startAt ? frenchDate(item.startAt) : 'Date à confirmer'}${upcoming ? '' : ' · passé'}`
      : item.speakerName || 'Sans auteur'
  return {
    kicker: KICKER[type] ?? 'Contenu',
    meta: `${when}${item.videoUrl ? '' : ' · sans lien'}`,
    tone: published ? ('success' as const) : ('warn' as const),
    badge: published ? 'Affiché sur le site' : 'Masqué du site',
    published,
  }
}

const Page = () => (
  <ContentAdmin
    title='Webinaires & vidéos'
    heroTitle='Webinaires, vidéos & podcasts'
    heroSubtitle='Ajoutez, modifiez, masquez ou supprimez les contenus de la page LawAsis. Chaque type a ses propres champs.'
    noun='Contenu'
    createLabel='Ajouter un contenu'
    endpoint='events'
    typeField={TYPE}
    hideContent
    reorder
    statusLabels={{ hide: 'Masquer du site', show: 'Afficher sur le site' }}
    fields={FIELDS}
    describe={describe}
    statusBody={(publish) => ({ status: publish ? 'PUBLISHED' : 'ARCHIVED' })}
    hint='Un contenu affiché apparaît aussitôt dans LawAsis ; masqué, il disparaît du site et reste ici pour être affiché de nouveau. Les flèches changent l’ordre à l’intérieur d’un même type.'
  />
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
