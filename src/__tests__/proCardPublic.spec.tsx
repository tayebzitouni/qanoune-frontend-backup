import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { Listing } from '@/api/models/listing'
import ProCard, { relativeLastConnection } from '@/components/Annuaire/ProCard'
import SocialLinksRow from '@/components/Annuaire/SocialLinksRow'

/*
 * What a card shows of a cabinet's "Présence digitale": the API already decides
 * who may be called or visited (Plus and Suits only), so the card prints what it
 * receives — a phone link, a website, the networks that were filled in — and the
 * language chips use the yellow of the Lovable card, not the competences' indigo.
 */

const listing = (over: Partial<Listing> = {}): Listing =>
  ({
    id: 'p1',
    firstName: 'Nabil',
    lastName: 'Sahoui',
    email: '',
    phoneNumber: '',
    speciality: 'avocat',
    isConfirmed: true,
    addresses: [{ city: 'Alger', country: 'Algérie' }],
    skills: [
      { id: 's1', slug: 'a', displayName: 'Droit pénal' },
      { id: 's2', slug: 'b', displayName: 'Droit social' },
    ],
    ...over,
  }) as unknown as Listing

describe('ProCard contact and social links', () => {
  afterEach(cleanup)

  it('shows no phone and no links when the API sent none (Access)', () => {
    const { container } = render(<ProCard listing={listing()} />)
    expect(container.querySelector('a[href^="tel:"]')).toBeNull()
    expect(container.querySelector('.ann_pro_social')).toBeNull()
  })

  it('prints the phone as a tel link, without its spaces', () => {
    const { container } = render(
      <ProCard listing={listing({ phoneNumber: '+213 550 12 34 56' })} />,
    )
    const link = container.querySelector('a[href^="tel:"]') as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('tel:+213550123456')
    expect(link.textContent).toContain('+213 550 12 34 56')
  })

  it('shows the website and the networks, each opening in a new tab safely', () => {
    const { container } = render(
      <ProCard
        listing={listing({
          website: 'https://cabinet.example',
          socialLinks: {
            linkedin: 'https://linkedin.com/in/x',
            tiktok: 'https://tiktok.com/@x',
          },
        })}
      />,
    )
    const links = Array.from(
      container.querySelectorAll('.ann_pro_social a'),
    ) as HTMLAnchorElement[]
    expect(links.map((a) => a.getAttribute('aria-label'))).toEqual([
      'Site web',
      'LinkedIn',
      'TikTok',
    ])
    links.forEach((a) => {
      expect(a.getAttribute('target')).toBe('_blank')
      expect(a.getAttribute('rel')).toContain('noopener')
    })
  })

  it('puts the languages in their own yellow chips, apart from the competences', () => {
    const { container } = render(
      <ProCard listing={listing({ languages: ['Français', 'Arabe'] })} />,
    )
    const lang = container.querySelectorAll('.ann_tag.is_lang')
    expect(Array.from(lang).map((el) => el.textContent)).toEqual([
      'Français',
      'Arabe',
    ])
    expect(container.querySelectorAll('.ann_tag:not(.is_lang)').length).toBe(2)
  })

  it('keeps three languages on the card when the cabinet chose more', () => {
    const { container } = render(
      <ProCard
        listing={listing({
          languages: ['Arabe', 'Français', 'Anglais', 'Turc', 'Russe'],
        })}
      />,
    )
    expect(
      Array.from(container.querySelectorAll('.ann_tag.is_lang')).map(
        (el) => el.textContent,
      ),
    ).toEqual(['Arabe', 'Français', 'Anglais'])
  })

  it('shows exactly the competences it receives, with no "+N" counter', () => {
    const { container } = render(
      <ProCard listing={listing({ skillCount: 9 })} />,
    )
    expect(container.querySelector('.ann_tag.is_more')).toBeNull()
    expect(screen.getByText('Droit pénal')).toBeTruthy()
  })

  it('adds the legal-aid chip beside the competences', () => {
    render(<ProCard listing={listing({ acceptsLegalAid: true })} />)
    expect(screen.getByText('Aide juridictionnelle')).toBeTruthy()
  })
})

describe('SocialLinksRow', () => {
  afterEach(cleanup)

  it('renders nothing without a website or a link', () => {
    const { container } = render(<SocialLinksRow socialLinks={{}} />)
    expect(container.firstChild).toBeNull()
  })
})

describe('ProCard layout, as the Lovable card', () => {
  afterEach(cleanup)

  it('prints the first name first, with the honorific of a lawyer', () => {
    render(<ProCard listing={listing()} />)
    expect(screen.getByText('Maître Nabil Sahoui')).toBeTruthy()
  })

  it('has no description paragraph, and keeps the divider block below the identity', () => {
    const { container } = render(
      <ProCard
        listing={listing({ description: 'Un long texte de présentation.' })}
      />,
    )
    expect(screen.queryByText('Un long texte de présentation.')).toBeNull()
    expect(container.querySelector('.ann_pro > .ann_pro_bottom')).toBeTruthy()
    // The competences sit in the column beside the avatar, not under the card.
    expect(container.querySelector('.ann_pro_ident .ann_pro_tags')).toBeTruthy()
  })

  it('puts the buttons inside the bottom block', () => {
    const { container } = render(<ProCard listing={listing()} />)
    expect(
      container.querySelector('.ann_pro_bottom .ann_pro_foot'),
    ).toBeTruthy()
  })
})

describe('relativeLastConnection', () => {
  const now = new Date(2026, 9, 27, 18, 0, 0)

  it('says today, yesterday, then the weekday, then the date', () => {
    expect(
      relativeLastConnection(new Date(2026, 9, 27, 8, 15).toISOString(), now),
    ).toBe("aujourd'hui à 08:15")
    expect(
      relativeLastConnection(new Date(2026, 9, 26, 14, 45).toISOString(), now),
    ).toBe('hier à 14:45')
    expect(
      relativeLastConnection(new Date(2026, 9, 22, 9, 5).toISOString(), now),
    ).toBe('jeudi à 09:05')
    expect(
      relativeLastConnection(new Date(2026, 9, 12, 9, 5).toISOString(), now),
    ).toMatch(/12 oct\. 2026/)
  })

  it('returns an unreadable value as it came', () => {
    expect(relativeLastConnection('n/a', now)).toBe('n/a')
  })
})
