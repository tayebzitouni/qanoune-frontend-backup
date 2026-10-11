import React from 'react'

import { FAQ, PAYS_COUVERTS } from '@/components/EServices/data'
import { FAQ_DATA } from '@/components/Section/FaqData'

/*
 * What the scripted assistant says. Nothing is written here: the answers are
 * the existing FAQ page's (FAQ_DATA) and the e-services page's (FAQ), shown
 * unchanged, plus one question about covered countries built from the same
 * PAYS_COUVERTS list the e-services page displays. Every link goes to a route
 * that exists.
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
        a: <p>Qanoune couvre {joinCountries(PAYS_COUVERTS)}.</p>,
      },
    ],
    cta: { label: 'Voir toute la FAQ', href: '/faq' },
  },
  {
    id: 'eservices',
    label: 'E-services',
    questions: FAQ.map(([q, a]: [string, string]) => ({
      q,
      a: <p>{a}</p>,
    })),
    cta: { label: 'Découvrir les e-services', href: '/service' },
  },
]

/** Shortcuts shown with every answer's follow-up. */
export const CHAT_LINKS = [
  { label: 'Annuaire', href: '/annuaire' },
  { label: 'Réserver une e-consultation', href: '/reservation' },
  { label: 'E-services', href: '/service' },
  { label: 'LawAssis', href: '/lawasis' },
]
