import React from 'react'

import ContentAdmin, {
  ContentItem,
  FieldSpec,
  TypeField,
} from '@/components/Admin/ContentAdmin'
import EventMeetLink, { MeetAlert } from '@/components/Admin/EventMeetLink'
import EventRegistrations from '@/components/Admin/EventRegistrations'
import { priceLabel } from '@/components/Lawasis/library'
import { frenchDate } from '@/components/Space/format'

/*
 * LawAsis media, managed by type.
 *
 * The first thing asked is the kind of content; only the fields that kind needs
 * follow.
 *
 *  Webinaire        → an event: programme, format, date and time, price (in euros
 *                     and in dinars; 0 or empty is free), places, whether
 *                     registration is open, and its replay once it is over. People
 *                     register inside Qanoune ("S'inscrire"), free or paid, and
 *                     the team reads who registered under each webinar
 *  Vidéo            → "Voir"
 *  Podcast / audio  → "Écouter"
 *
 * The price is shown on the card, and it is also what a paid registration
 * charges: the server reads it from here, never from the browser. The person
 * registering chooses how to pay among the prices the webinar has: dinars (SATIM)
 * or euros (Mollie). A webinar with one price can only be paid in that currency.
 * A video and a podcast have no price and no registration.
 *
 * Each webinar has one Google Meet link, made by Qanoune at the first confirmed
 * registration. If Google fails, the card says so and the team pastes a link by
 * hand (EventMeetLink); the list warns about every webinar in that case.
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
    label: 'Prix en euros (€)',
    help: '0 ou vide : gratuit. Le visiteur peut payer en euros par carte bancaire (Mollie). C’est ce prix qui est facturé : il est lu ici par le serveur, jamais depuis le navigateur.',
    type: 'number',
    types: ['webinar'],
  },
  {
    name: 'priceDzd',
    label: 'Prix en dinars (DZD)',
    help: 'Le visiteur peut aussi payer en dinars (carte CIB / Edahabia, SATIM) : il choisit avant de payer. Sans prix en dinars, seul le paiement en euros est proposé ; sans prix en euros, seul le paiement en dinars. Aucune conversion n’est faite.',
    type: 'number',
    types: ['webinar'],
  },
  {
    name: 'capacity',
    label: 'Places',
    help: 'Vide ou 0 : illimité. Quand toutes les places sont prises, la carte affiche « Complet ».',
    type: 'number',
    types: ['webinar'],
  },
  {
    name: 'isRegistrationOpen',
    label: 'Inscriptions',
    options: ['true', 'false'],
    optionLabels: { true: 'Ouvertes', false: 'Fermées' },
    help: 'Fermées : l’événement reste affiché mais on ne peut plus s’y inscrire.',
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
    const euros = Number(item.price) || 0
    const dinars = Number(item.priceDzd) || 0
    const price = priceLabel(euros, dinars)
    const when = `${item.startAt ? frenchDate(item.startAt) : 'Date à confirmer'}${upcoming ? '' : ' · passé'}`
    const warnings = [
      // A paid event is payable only in the currencies it has a price in.
      euros > 0 && !dinars ? 'paiement en euros uniquement' : '',
      dinars > 0 && !euros ? 'paiement en dinars uniquement' : '',
      item.meet?.attention ? 'lien Google Meet à ajouter' : '',
      !upcoming && !item.videoUrl ? 'sans replay' : '',
      upcoming && item.isRegistrationOpen === false
        ? 'inscriptions fermées'
        : '',
    ].filter(Boolean)
    const places = item.capacity
      ? `${item.registrations?.held ?? 0}/${item.capacity} places`
      : ''
    meta = [when, price, places, ...warnings].filter(Boolean).join(' · ')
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
    heroSubtitle='Ajoutez, modifiez, masquez ou supprimez les contenus de la page LawAsis. Un webinaire est un événement : prix, places, inscriptions (gérées dans Qanoune) et replay. Chaque type a ses propres champs.'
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
    listNotice={(items) => <MeetAlert items={items} />}
    extra={(item, reload) =>
      (item.mediaType ?? 'webinar') === 'webinar' ? (
        <>
          <EventMeetLink item={item} reload={reload} />
          <EventRegistrations item={item} />
        </>
      ) : null
    }
    hint='Un contenu affiché apparaît aussitôt dans LawAsis ; masqué, il disparaît du site et reste ici pour être affiché de nouveau. Les flèches changent l’ordre à l’intérieur d’un même type.'
  />
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
