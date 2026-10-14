import { fireEvent, render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { ORIENTATION } from '@/components/EServices/data'
import OfferChoice, {
  ReservationOffer,
} from '@/components/Reservation/OfferChoice'

const StatefulChoice = () => {
  const [value, setValue] = useState<ReservationOffer | null>(null)
  return <OfferChoice value={value} onChange={setValue} />
}

describe('public service choices', () => {
  it('states the paid E-Orientation price and indicative dinar equivalent', () => {
    expect(ORIENTATION.prix).toBe('15 €')
    expect(ORIENTATION.prixNote).toContain('2 000 DZD')
    expect(ORIENTATION.baseline).not.toContain('gratuit')
  })

  it('asks for unit or subscription before revealing the subscription CTA', () => {
    render(<StatefulChoice />)

    expect(screen.getByText('Consultation à l’unité')).toBeTruthy()
    expect(screen.getByText('Abonnement Qanoune Perso')).toBeTruthy()
    expect(screen.queryByText('Continuer avec l’abonnement')).toBeNull()

    fireEvent.click(screen.getByText('Abonnement Qanoune Perso'))

    const link = screen.getByText('Continuer avec l’abonnement').closest('a')
    expect(link?.getAttribute('href')).toBe(
      '/offre-de-service?plan=abonnement-particulier',
    )
  })
})
