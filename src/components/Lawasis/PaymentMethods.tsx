import React from 'react'
import { LuCreditCard } from 'react-icons/lu'

import type {
  PaymentCurrency,
  PaymentOption,
} from '@/api/eventRegistration.api'

import { METHOD_LABELS } from './eventPageRules'

/*
 * How to pay a paid event: in dinars (card CIB / Edahabia, through SATIM) or in
 * euros (bank card, through Mollie), chosen before "Payer". The same choice is made
 * by a signed-in person and by a visitor with no account.
 */
const PaymentMethods = ({
  options,
  currency,
  onChange,
}: {
  options: PaymentOption[]
  currency: PaymentCurrency | null
  onChange: (currency: PaymentCurrency) => void
}) => (
  <fieldset className='ev_methods'>
    <legend>Moyen de paiement</legend>
    {options.map((option) => {
      const text = METHOD_LABELS[option.currency]
      return (
        <label
          key={option.currency}
          className={`ev_method${currency === option.currency ? ' is_on' : ''}${
            option.available ? '' : ' is_off'
          }`}
        >
          <input
            type='radio'
            name='moyen'
            value={option.currency}
            checked={currency === option.currency}
            disabled={!option.available}
            onChange={() => onChange(option.currency)}
          />
          <span className='ev_method_text'>
            <strong>
              <LuCreditCard aria-hidden='true' /> {text.title}
            </strong>
            <small>
              {option.available
                ? text.note
                : 'Prix non disponible dans cette devise'}
            </small>
          </span>
          <span className='ev_method_price'>{option.label ?? '—'}</span>
        </label>
      )
    })}
  </fieldset>
)

export default PaymentMethods
