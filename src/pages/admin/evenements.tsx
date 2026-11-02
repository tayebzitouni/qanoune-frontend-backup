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
 * follow.
 *
 *  Webinaire        → an event: programme, format, date and time, price (0 or
 *                     empty is free), the page to register on ("S'inscrire"),
 *                     and its replay once it is over ("Replay")
 *  Vidéo            → "Voir"
 *  Podcast / audio  → "Écouter"
 *
 * Registering happens on the page the link points to; the site charges nothing
 * and holds no registration, so the price is shown, not collected. A video and a
 * podcast have no price and no registration link.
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

  // ---- webinaire (an event)
  {
    name: 'programme',
    label: 'Programme',
    options: ['webinar', 'workshop', 'juris-meetup'],
    optionLabels: {
      webinar: 'Webinaires & Lives',
      workshop: 'Workshops',
      'juris-meetup': 'Juris Meet-up',
    },
    help: 'Affiché au-dessus du titre.',
    types: ['webinar'],
  },
  {
    name: 'format',
    label: 'Format',
    help: 'Par exemple : « Rencontre présentielle + live », « Atelier en ligne, 12 places ».',
    types: ['webinar'],
  },
  {
    name: 'startAt',
    label: 'Date et heure de début',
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
    name: 'price',
    label: 'Prix (€)',
    help: '0 ou vide : gratuit. Le prix est affiché sur la carte ; l’inscription et le paiement se font sur la page du lien d’inscription.',
    type: 'number',
    types: ['webinar'],
  },
  {
    name: 'calendlyEvent',
    label: 'Lien d’inscription',
    help: 'La page où l’on s’inscrit (Calendly, formulaire…). Sans lien, la carte d’un webinaire à venir affiche « Inscriptions bientôt ouvertes ».',
    type: 'url',
    types: ['webinar'],
  },
  {
    name: 'videoUrl',
    label: 'Lien du replay',
    help: 'Le replay, une fois le webinaire passé. Sans lien, la carte affiche « Replay bientôt disponible ».',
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
  let meta: string
  if (type === 'webinar') {
    const price = Number(item.price) > 0 ? `${item.price} €` : 'Gratuit'
    const when = `${item.startAt ? frenchDate(item.startAt) : 'Date à confirmer'}${upcoming ? '' : ' · passé'}`
    const missing = upcoming
      ? item.calendlyEvent
        ? ''
        : ' · sans lien d’inscription'
      : item.videoUrl
        ? ''
        : ' · sans replay'
    meta = `${when} · ${price}${missing}`
  } else {
    meta = `${item.speakerName || 'Sans auteur'}${item.videoUrl ? '' : ' · sans lien'}`
  }
  return {
    kicker: KICKER[type] ?? 'Contenu',
    meta,
    tone: published ? ('success' as const) : ('warn' as const),
    badge: published ? 'Affiché sur le site' : 'Masqué du site',
    published,
  }
}

const Page = () => (
  <ContentAdmin
    title='Webinaires & vidéos'
    heroTitle='Webinaires, vidéos & podcasts'
    heroSubtitle='Ajoutez, modifiez, masquez ou supprimez les contenus de la page LawAsis. Un webinaire est un événement : prix, lien d’inscription et replay. Chaque type a ses propres champs.'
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
