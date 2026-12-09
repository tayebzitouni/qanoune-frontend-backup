import React, { useEffect, useRef, useState } from 'react'

/** The dialling codes offered in front of every phone field. */
export const DIAL_CODES = [
  { pays: 'Algérie', indicatif: '+213' },
  { pays: 'Maroc', indicatif: '+212' },
  { pays: 'Tunisie', indicatif: '+216' },
  { pays: 'Mauritanie', indicatif: '+222' },
  { pays: 'France', indicatif: '+33' },
  { pays: 'Belgique', indicatif: '+32' },
  { pays: 'Canada', indicatif: '+1' },
]

const longestFirst = [...DIAL_CODES].sort(
  (left, right) => right.indicatif.length - left.indicatif.length,
)

/** Split a stored number into its code and the part the person types. */
export const splitPhone = (raw: string): { code: string; local: string } => {
  const value = (raw ?? '').trim()
  if (!value) return { code: '+213', local: '' }

  const prefixed = longestFirst.find((entry) =>
    value.startsWith(entry.indicatif),
  )
  if (prefixed) {
    return {
      code: prefixed.indicatif,
      local: value.slice(prefixed.indicatif.length).trim(),
    }
  }

  const compact = value.replace(/[\s().-]/g, '')
  if (/^\d+$/.test(compact)) {
    const bare = longestFirst.find((entry) => {
      const digits = entry.indicatif.slice(1)
      return compact.startsWith(digits) && compact.length > digits.length + 4
    })
    if (bare) {
      return {
        code: bare.indicatif,
        local: compact.slice(bare.indicatif.length - 1),
      }
    }
  }

  return { code: '+213', local: value }
}

/** The code, then the number as the person wrote it. Empty when there is no number. */
export const joinPhone = (code: string, local: string): string => {
  const trimmed = local.trim()
  return trimmed ? `${code} ${trimmed}` : ''
}

type Props = {
  value: string
  onChange: (value: string) => void
  id?: string
  name?: string
  inputClassName?: string
  selectClassName?: string
  placeholder?: string
  required?: boolean
  onBlur?: React.FocusEventHandler<HTMLInputElement>
  /**
   * The country chosen next to this field. When it changes the dialling code
   * follows it (+213 for Algérie, +212 for Maroc…); a country that has no code in
   * the list leaves the code as it is, and the person can still pick one.
   */
  country?: string
}

/** The dialling code of a country in the list, or null. */
export const dialCodeOf = (country?: string | null): string | null =>
  DIAL_CODES.find((entry) => entry.pays === (country ?? '').trim())
    ?.indicatif ?? null

/**
 * Country code, then the number. Algeria is selected until the person says
 * otherwise. An existing number that already starts with a code keeps that code.
 */
const IndicatifPhone = ({
  value,
  onChange,
  id,
  name,
  inputClassName,
  selectClassName,
  placeholder = '6 51 88 35 98',
  required,
  onBlur,
  country,
}: Props) => {
  const initial = splitPhone(value)
  // Nothing typed yet and a country already chosen: start on that country's code.
  const [code, setCode] = useState(
    !value && dialCodeOf(country)
      ? (dialCodeOf(country) as string)
      : initial.code,
  )
  const [local, setLocal] = useState(initial.local)
  const emitted = useRef(value)

  useEffect(() => {
    if (value === emitted.current) return
    const next = splitPhone(value)
    setCode(next.code)
    setLocal(next.local)
    emitted.current = value
  }, [value])

  const write = (nextCode: string, nextLocal: string) => {
    const next = joinPhone(nextCode, nextLocal)
    emitted.current = next
    setCode(nextCode)
    setLocal(nextLocal)
    onChange(next)
  }

  // The code follows the country as soon as the country changes.
  const lastCountry = useRef(country)
  useEffect(() => {
    if (country === lastCountry.current) return
    lastCountry.current = country
    const wanted = dialCodeOf(country)
    if (wanted) write(wanted, local)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country])

  return (
    <div
      className='phone_indicatif'
      style={{ display: 'flex', gap: 8, minWidth: 0 }}
    >
      <select
        aria-label='Indicatif pays'
        className={selectClassName || inputClassName}
        value={code}
        onChange={(event) => write(event.target.value, local)}
        style={{ width: '11.5rem', flex: '0 0 auto' }}
      >
        {DIAL_CODES.map((entry) => (
          <option key={entry.pays} value={entry.indicatif}>
            {entry.pays} {entry.indicatif}
          </option>
        ))}
      </select>
      <input
        id={id}
        name={name}
        type='tel'
        inputMode='tel'
        autoComplete='tel-national'
        className={inputClassName}
        placeholder={placeholder}
        value={local}
        required={required}
        maxLength={20}
        onChange={(event) => write(code, event.target.value)}
        onBlur={onBlur}
        style={{ flex: '1 1 auto', minWidth: 0, width: 'auto' }}
      />
    </div>
  )
}

export default IndicatifPhone
