import fs from 'fs'
import path from 'path'

import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CHAT_LINKS, CHAT_TOPICS } from '@/components/Chatbot/chatContent'
import {
  CONSULTATION,
  FORFAITS,
  ORIENTATION,
} from '@/components/EServices/data'

/*
 * The chatbot must not say what the platform no longer does. Its answers are read
 * back here against the configuration they are built from: the prices of the
 * services, the way of paying (SATIM in dinars for Algeria, Mollie in euros
 * elsewhere), the forfaits that can be bought, the routes that exist.
 */
const html = (node: React.ReactNode): string =>
  renderToStaticMarkup(<div>{node}</div>)

const everyAnswer = CHAT_TOPICS.flatMap((topic) =>
  topic.questions.map((question) => ({
    topic: topic.id,
    q: question.q,
    html: html(question.a),
    text: html(question.a)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' '),
  })),
)

const PAGES = path.resolve(__dirname, '../pages')

/** Whether a site path is a page (or a redirect page) of the app. */
const routeExists = (route: string): boolean => {
  const clean = route.split(/[?#]/)[0].replace(/\/$/, '') || '/index'
  return ['.tsx', '.jsx', '.ts', '/index.tsx', '/index.jsx', '/index.ts'].some(
    (suffix) => fs.existsSync(path.join(PAGES, `${clean}${suffix}`)),
  )
}

describe('chatbot content', () => {
  it('has the topics of the site: Qanoune, E-services, Cabinets and LawAsis', () => {
    expect(CHAT_TOPICS.map((topic) => topic.label)).toEqual([
      'Qanoune',
      'E-services',
      'Cabinets',
      'LawAsis',
    ])
  })

  it('never shows a raw HTML entity or a blank question', () => {
    everyAnswer.forEach((answer) => {
      expect(answer.q.trim()).not.toBe('')
      expect(answer.q).not.toMatch(/&[a-z]+;/i)
      expect(answer.text).not.toMatch(/&(apos|amp|quot);/)
    })
  })

  it('links only to pages that exist', () => {
    const hrefs = new Set<string>()
    everyAnswer.forEach((answer) =>
      Array.from(answer.html.matchAll(/href="([^"]+)"/g)).forEach((match) => {
        if (match[1].startsWith('/')) hrefs.add(match[1])
      }),
    )
    CHAT_LINKS.forEach((link) => hrefs.add(link.href))
    CHAT_TOPICS.forEach((topic) => hrefs.add(topic.cta.href))
    expect(hrefs.size).toBeGreaterThan(5)
    hrefs.forEach((href) => expect(routeExists(href), href).toBe(true))
  })

  it('quotes the prices of the services, from their own configuration', () => {
    const find = (needle: string) =>
      everyAnswer.find((answer) => answer.q.includes(needle))?.text ?? ''
    const consult = find('Combien coûte une E-Consultation')
    expect(consult).toContain(CONSULTATION.prix)
    expect(consult).toContain(CONSULTATION.prixLocal)
    const orientation = find('Combien coûte l’E-Orientation')
    expect(orientation).toContain(ORIENTATION.prix)
    expect(orientation).toContain(ORIENTATION.prixLocal)
    const perso = FORFAITS.find((forfait) => forfait.slug === 'perso')
    const abonnement = find('Qanoune Perso')
    expect(abonnement).toContain(perso?.prix)
    expect(abonnement).toContain(perso?.prixLocal)
  })

  it('says only Qanoune Perso can be bought, and that Start and Business are coming', () => {
    const forfaits = FORFAITS.filter((forfait) => forfait.available)
    expect(forfaits.map((forfait) => forfait.slug)).toEqual(['perso'])
    const buy = everyAnswer.find((answer) =>
      answer.q.includes('acheter un abonnement'),
    )
    expect(buy?.text).toMatch(/Qanoune Perso/)
    expect(buy?.text).toMatch(/Start/)
    expect(buy?.text).toMatch(/bientôt disponible/)
  })

  it('describes the payment as the platform does it: cards, SATIM in dinars, Mollie in euros', () => {
    const text = everyAnswer.map((answer) => answer.text).join(' ')
    expect(text).toMatch(/SATIM/)
    expect(text).toMatch(/Mollie/)
    expect(text).toMatch(/CIB/)
    // Tunisia and Morocco do not pay in local currency.
    expect(text).not.toMatch(/dinar tunisien|dirham/i)
  })

  it('no longer carries the old business rules', () => {
    const text = everyAnswer.map((answer) => answer.text).join(' ')
    expect(text).not.toMatch(/virement bancaire/i)
    expect(text).not.toMatch(/\bCash\b/)
    expect(text).not.toMatch(/bureaux/i)
    expect(text).not.toMatch(/72 ?H/i)
    expect(text).not.toMatch(/Chaque forfait inclut/)
    expect(text).not.toMatch(/inscription est ouverte uniquement/i)
    expect(text).not.toMatch(/tarif forfaitaire annuel/i)
  })

  it('sends a cabinet to the adhesion page, and says how it is listed', () => {
    const register = everyAnswer.find((answer) =>
      answer.q.includes('s’inscrire à Qanoune lorsqu’on est un professionnel'),
    )
    expect(register?.html).toContain('href="/adhesion"')
    expect(register?.html).not.toContain('/signup')
    expect(register?.text).toMatch(/Access/)
    expect(register?.text).toMatch(/Suits/)
    expect(register?.text).toMatch(/Vérifié/)
  })

  it('keeps the Contratèque locked and never promises a registration for LawAsis', () => {
    const lawasis = everyAnswer.filter((answer) => answer.topic === 'lawasis')
    expect(lawasis.length).toBeGreaterThanOrEqual(4)
    const contrateque = lawasis.find((answer) =>
      answer.q.includes('Contratèque'),
    )
    expect(contrateque?.text).toMatch(/Pas encore/)
    expect(contrateque?.text).toMatch(/pas accessibles/)
    const media = lawasis.find((answer) => answer.q.includes('webinaire'))
    expect(media?.text).toContain('Voir')
    expect(media?.text).toContain('Écouter')
    lawasis.forEach((answer) => expect(answer.text).not.toMatch(/S’inscrire/))
  })

  it('writes the name LawAsis, never LawAssis', () => {
    const text = CHAT_TOPICS.map((topic) => topic.label)
      .concat(everyAnswer.map((answer) => answer.text))
      .concat(CHAT_LINKS.map((link) => link.label))
      .join(' ')
    expect(text).toMatch(/LawAsis/)
    expect(text).not.toMatch(/law ?assis/i)
  })
})
