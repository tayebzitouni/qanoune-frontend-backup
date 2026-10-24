import React, { createContext, useContext, useEffect, useState } from 'react'

import BookingAPI from '@/api/booking.api'
import {
  Catalogue,
  DEFAULT_CATALOGUE,
  applyFigures,
  figuresFrom,
} from '@/api/catalogue'
import client from '@/axios'
import { ECONSULTATION_TYPE_ID } from '@/components/Reservation/data'

const CatalogueContext = createContext<Catalogue>(DEFAULT_CATALOGUE)

/** One read per page load, shared by everything that shows a price. */
let pending: Promise<Catalogue> | null = null

const load = (): Promise<Catalogue> => {
  if (!pending) {
    pending = Promise.all([
      // type 'all': E-Orientation has its own type, so a client-only query misses it.
      client
        .post('/plans/client', { type: 'all' })
        .then((res) => res.data as unknown[])
        .catch(() => null),
      BookingAPI.getConsultationTypes().catch(() => null),
    ])
      .then(([plans, types]) =>
        applyFigures(
          figuresFrom(
            (plans as never[]) ?? [],
            types?.find((type) => type.id === ECONSULTATION_TYPE_ID) ?? null,
          ),
        ),
      )
      .catch(() => DEFAULT_CATALOGUE)
  }
  return pending
}

/**
 * Supplies the live prices of the services to every page.
 *
 * The first paint uses the copy's own figures; the live ones replace them as
 * soon as they arrive. They only differ when the team has changed a price.
 */
export const CatalogueProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const [catalogue, setCatalogue] = useState<Catalogue>(DEFAULT_CATALOGUE)

  useEffect(() => {
    let cancelled = false
    load().then((next) => {
      if (!cancelled) setCatalogue(next)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <CatalogueContext.Provider value={catalogue}>
      {children}
    </CatalogueContext.Provider>
  )
}

export const useCatalogue = (): Catalogue => useContext(CatalogueContext)
