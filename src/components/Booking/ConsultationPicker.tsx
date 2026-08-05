import React from 'react'
import { FaClock, FaRegCheckCircle } from 'react-icons/fa'

import { ConsultationType } from '@/api/models/booking'

import { formatDuration, formatPrice } from './format'

type Props = {
  types: ConsultationType[]
  selected: string | null
  onSelect: (id: string) => void
}

/**
 * The consultations on offer, as cards.
 *
 * A dropdown hid the thing the visitor is actually comparing — how long it
 * lasts and what it costs. Cards put both in front of them and make the free
 * option obvious, which is the one most people should start with.
 */
const ConsultationPicker = ({ types, selected, onSelect }: Props) => (
  <div className='consultation_list'>
    {types.map((type) => {
      const active = selected === type.id
      const free = type.priceAmount === 0

      return (
        <button
          key={type.id}
          type='button'
          className={`consultation_card ${active ? 'is_active' : ''}`}
          onClick={() => onSelect(type.id)}
          aria-pressed={active}
        >
          <span className='tick'>
            <FaRegCheckCircle />
          </span>

          <span className='body'>
            <span className='name'>{type.name}</span>
            {type.description && (
              <span className='desc'>{type.description}</span>
            )}
            <span className='meta'>
              <FaClock /> &nbsp;{formatDuration(type.durationMinutes)}
            </span>
          </span>

          <span className={`price ${free ? 'is_free' : ''}`}>
            {formatPrice(type.priceAmount, type.currency)}
          </span>
        </button>
      )
    })}
  </div>
)

export default ConsultationPicker
