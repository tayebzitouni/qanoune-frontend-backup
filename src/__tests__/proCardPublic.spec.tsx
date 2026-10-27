import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { Listing } from '@/api/models/listing'
import ProCard from '@/components/Annuaire/ProCard'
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
