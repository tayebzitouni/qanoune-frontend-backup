import React from 'react'

import merge from './merge'
import { Input, Label, SELECT_CLASS } from './ui'

/** The dialling codes of the countries the platform serves. */
export const PAYS_INDICATIFS = [
  { pays: 'algerie', label: 'Algérie', indicatif: '+213' },
  { pays: 'maroc', label: 'Maroc', indicatif: '+212' },
  { pays: 'tunisie', label: 'Tunisie', indicatif: '+216' },
  { pays: 'mauritanie', label: 'Mauritanie', indicatif: '+222' },
  { pays: 'france', label: 'France', indicatif: '+33' },
  { pays: 'belgique', label: 'Belgique', indicatif: '+32' },
  { pays: 'canada', label: 'Canada', indicatif: '+1' },
]

const normalise = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

/** The code for a country, whichever way it is spelled; Algeria's when unknown. */
export const indicatifDe = (country: string): string =>
  PAYS_INDICATIFS.find((entry) => entry.pays === normalise(country))
    ?.indicatif ?? '+213'

/** Phone with a country code: the code, then the number as people write it. */
export const TelephoneField = ({
  indicatif,
  onIndicatifChange,
  value,
  onChange,
  id = 'tel',
}: {
  indicatif: string
  onIndicatifChange: (value: string) => void
  value: string
  onChange: (value: string) => void
  id?: string
}) => (
  <div className='min-w-0 space-y-1.5'>
    <Label htmlFor={id}>Téléphone</Label>
    <div className='flex min-w-0 gap-2'>
      <select
        aria-label='Indicatif pays'
        value={indicatif}
        onChange={(event) => onIndicatifChange(event.target.value)}
        className={merge(SELECT_CLASS, 'w-[11.5rem] shrink-0 px-2')}
      >
        {PAYS_INDICATIFS.map((entry) => (
          <option key={entry.pays} value={entry.indicatif}>
            {entry.label} {entry.indicatif}
          </option>
        ))}
      </select>
      <Input
        id={id}
        type='tel'
        inputMode='tel'
        maxLength={20}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className='min-w-0 flex-1'
        placeholder='6 51 88 35 98'
      />
    </div>
  </div>
)

/**
 * The number as the server stores it: the code and the digits, without the zero
 * people write before a national number ("0651…" with +213 is +213651…).
 */
export const phoneForServer = (indicatif: string, local: string): string => {
  const digits = local.replace(/\D/g, '').replace(/^0+/, '')
  return digits ? `${indicatif}${digits}` : ''
}
