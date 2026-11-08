import Link from 'next/link'
import React from 'react'

import {
  CONSULTATION,
  FAQ,
  FORFAITS,
  ORIENTATION,
  PAYS_COUVERTS,
} from '@/components/EServices/data'
import { FAQ_DATA } from '@/components/Section/FaqData'

/*
 * What the scripted assistant says.
 *
 * Nothing is invented here: the answers come from the site's own configuration.
 *  - The Qanoune topic is the FAQ page's questions (FAQ_DATA), plus the covered
 *    countries (PAYS_COUVERTS, the e-services page's list).
 *  - The E-services topic is the e-services FAQ plus a few answers built from the
 *    services' own figures (CONSULTATION, ORIENTATION, FORFAITS in EServices/data,
 *    which are the catalogue's prices) and from the booking funnel as it runs
 *    today: pay, describe the need, choose the slot.
 *  - The Cabinets topic says what the adhesion page says (Access, Access Plus,
 *    Suits) and what the back end does (a cabinet is listed as soon as it is
 *    registered, the « Vérifié » badge follows the team's validation, contact
 *    details are a Suits benefit).
 *  - The LawAsis topic says what the LawAsis page holds. The Contratèque is not
 *    open, and no model can be reached.
 *
 * Every link goes to a route that exists. Payment follows the gateway rule of the
 * back end: SATIM in dinars for Algeria, Mollie in euros everywhere else.
 */
export type ChatQuestion = { q: string; a: React.ReactNode }

export type ChatTopic = {
  id: string
  label: string
  questions: ChatQuestion[]
  cta: { label: string; href: string }
}

const joinCountries = (countries: string[]): string => {
  if (countries.length < 2) return countries.join('')
  return `${countries.slice(0, -1).join(', ')} et ${
    countries[countries.length - 1]
  }`
}

const PERSO = FORFAITS.find((forfait) => forfait.slug === 'perso')

export const CHAT_GREETING =
  'Salut 👋 Je suis l’assistante Qanoune. Choisissez une question, je vous réponds et je vous emmène au bon service.'

export const CHAT_TOPICS: ChatTopic[] = [
  {
    id: 'qanoune',
    label: 'Qanoune',
    questions: [
      ...FAQ_DATA.map((item: { title: string; content: React.ReactNode }) => ({
        q: String(item.title).trim(),
        a: item.content,
      })),
      {
        q: 'Dans quels pays le service est-il disponible ?',
        a: (
          <p>
            Qanoune couvre {joinCountries(PAYS_COUVERTS)}. Le paiement se fait
            en dinars (SATIM) depuis l’Algérie, et en euros (Mollie) depuis tous
            les autres pays.
          </p>
        ),
      },
    ],
    cta: { label: 'Voir toute la FAQ', href: '/faq' },
  },
  {
    id: 'eservices',
    label: 'E-services',
    questions: [
      {
        q: 'Comment réserver une E-Consultation ?',
        a: (
          <>
            <p>En quatre étapes, sur la page de réservation :</p>
            <ul>
              <li>vous choisissez la formule et vos coordonnées ;</li>
              <li>vous payez en ligne ;</li>
              <li>vous décrivez votre besoin ;</li>
              <li>
                vous choisissez le jour et l’heure : le lien Google Meet vous
                est envoyé par e-mail, avec des rappels avant le rendez-vous.
              </li>
            </ul>
            <p>
              <Link href='/reservation'>Réserver une E-Consultation</Link>
            </p>
          </>
        ),
      },
      {
        q: 'Combien coûte une E-Consultation ?',
        a: (
          <p>
            {CONSULTATION.prix}, soit {CONSULTATION.prixLocal} lorsque vous
            payez depuis l’Algérie : {CONSULTATION.prixNote}, pour 30 minutes en
            visioconférence avec un conseiller Qanoune. Le paiement se fait par
            carte, en dinars (CIB ou Edahabia, via SATIM) depuis l’Algérie, en
            euros (Mollie) ailleurs.
          </p>
        ),
      },
      {
        q: 'Qu’est-ce que l’abonnement Qanoune Perso ?',
        a: (
          <>
            <p>
              {PERSO.nom} : {PERSO.prix} {PERSO.periode} ({PERSO.prixLocal}{' '}
              depuis l’Algérie) pour 10 e-Consultations de 30 minutes à utiliser
              dans l’année, pour vous ou pour l’un de vos proches, avec un
              espace personnel pour suivre vos crédits et vos rendez-vous.
            </p>
            <p>
              C’est le seul forfait ouvert aujourd’hui : Qanoune Start et
              Qanoune Business sont annoncés « bientôt disponible ».
            </p>
          </>
        ),
      },
      {
        q: 'Combien coûte l’E-Orientation ?',
        a: (
          <p>
            {ORIENTATION.prix}, soit {ORIENTATION.prixLocal} depuis l’Algérie (
            {ORIENTATION.prixNote}). Ce service sera bientôt disponible : le
            questionnaire et la mise en relation ne sont pas encore ouverts.
          </p>
        ),
      },
      ...FAQ.map(([q, a]: [string, string]) => ({
        q,
        a: <p>{a}</p>,
      })),
    ],
    cta: { label: 'Découvrir les e-services', href: '/service' },
  },
  {
    id: 'cabinets',
    label: 'Cabinets',
    questions: [
      {
        q: 'Quels sont les plans pour les cabinets ?',
        a: (
          <>
            <ul>
              <li>
                <b>Access</b> : trois mois offerts pour référencer votre
                activité, puis passage à un plan payant.
              </li>
              <li>
                <b>Access Plus</b> : visibilité renforcée, ressources et
                avantages négociés ; le tarif est affiché sur la page Adhésion
                (en euros, ou en dinars depuis l’Algérie).
              </li>
              <li>
                <b>Suits</b> : plan sélectif, sur validation de l’équipe.
              </li>
            </ul>
            <p>
              <Link href='/adhesion'>Voir les plans d’adhésion</Link>
            </p>
          </>
        ),
      },
      {
        q: 'Mon cabinet apparaît-il tout de suite dans l’annuaire ?',
        a: (
          <p>
            Oui : votre fiche est publiée dès que votre inscription est
            terminée. Le badge « Vérifié » s’ajoute ensuite, lorsque l’équipe
            Qanoune a validé vos documents.
          </p>
        ),
      },
      {
        q: 'Quelles coordonnées s’affichent sur la fiche d’un cabinet ?',
        a: (
          <p>
            Tous les visiteurs peuvent écrire au cabinet par la messagerie
            Qanoune. Le téléphone, l’e-mail professionnel, le site web et les
            liens de réseaux sociaux ne s’affichent que pour les cabinets du
            plan Suits.
          </p>
        ),
      },
      {
        q: 'Comment accéder au plan Suits ?',
        a: (
          <p>
            Sur demande, après validation de l’équipe Qanoune : ancienneté,
            expérience et références, vérification des informations,
            disponibilité et réactivité. Depuis la page Adhésion, le bouton «
            Vérifier mon éligibilité » lance la demande.
          </p>
        ),
      },
    ],
    cta: { label: 'Rejoindre l’annuaire', href: '/adhesion' },
  },
  {
    id: 'lawasis',
    label: 'LawAsis',
    questions: [
      {
        q: 'Qu’est-ce que LawAsis ?',
        a: (
          <p>
            LawAsis est la documentation Qanoune : des webinaires et événements,
            des vidéos et podcasts, des guides issus de sources publiques et,
            plus tard, la Contratèque. Les contenus s’ouvrent depuis la page,
            sans inscription ni paiement.
          </p>
        ),
      },
      {
        q: 'Comment regarder un webinaire ou écouter un podcast ?',
        a: (
          <p>
            Sur la page LawAsis, chaque carte a son bouton : « Voir » pour un
            webinaire ou une vidéo, « Écouter » pour un podcast. Rien n’est à
            payer et il n’y a pas d’inscription à faire.
          </p>
        ),
      },
      {
        q: 'Où trouver les guides ?',
        a: (
          <p>
            Dans la section Guides de LawAsis : des guides issus de sources
            publiques (administration, CNIL…), avec la licence de chaque source.
            Les guides rédigés par l’équipe Qanoune sont sur la page{' '}
            <Link href='/guides'>Guides</Link>.
          </p>
        ),
      },
      {
        q: 'La Contratèque est-elle disponible ?',
        a: (
          <p>
            Pas encore. Les modèles d’actes sont annoncés « bientôt disponible »
            : ils ne sont pas accessibles pour le moment.
          </p>
        ),
      },
    ],
    cta: { label: 'Ouvrir LawAsis', href: '/lawasis' },
  },
]

/** Shortcuts shown with every answer's follow-up. */
export const CHAT_LINKS = [
  { label: 'Annuaire', href: '/annuaire' },
  { label: 'Réserver une e-consultation', href: '/reservation' },
  { label: 'E-services', href: '/service' },
  { label: 'LawAsis', href: '/lawasis' },
]
