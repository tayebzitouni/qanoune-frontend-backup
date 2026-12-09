import React, { useRef, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'

import AccountAPI, { AccountError } from '@/api/account.api'
import { useSession } from '@/components/session/SessionProvider'

type Props = {
  /** Called once the server has accepted the code. */
  onConfirmed: () => void
}

const CODE_LENGTH = 6

/**
 * Where the six-digit code from the confirmation message is typed.
 *
 * The code is checked, counted and limited by the back end; this only collects
 * it. It is sent by itself as soon as the sixth digit is there, and again by the
 * button, never twice for the same digits.
 */
const EmailCodeForm = ({ onConfirmed }: Props) => {
  const { refresh } = useSession()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const sent = useRef('')

  const submit = async (value: string) => {
    if (busy || value.length !== CODE_LENGTH || sent.current === value) return
    sent.current = value
    setBusy(true)
    setError('')
    try {
      await AccountAPI.verifyEmailCode(value)
      // The site now knows the address is confirmed: the account opens.
      await refresh()
      onConfirmed()
    } catch (caught) {
      setError(
        caught instanceof AccountError
          ? caught.message
          : 'Ce code n’a pas pu être vérifié.',
      )
      // The same digits are not worth sending again; a different try is.
      setBusy(false)
    }
  }

  const change = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, CODE_LENGTH)
    setCode(digits)
    if (error) setError('')
    // Editing the digits makes the same ones worth trying again later.
    if (digits.length < CODE_LENGTH) sent.current = ''
    if (digits.length === CODE_LENGTH) submit(digits)
  }

  return (
    <form
      className='co_code'
      onSubmit={(event) => {
        event.preventDefault()
        submit(code)
      }}
    >
      <label htmlFor='co_code_input' className='co_code_label'>
        Code à 6 chiffres
      </label>
      <input
        id='co_code_input'
        className='co_code_input'
        inputMode='numeric'
        autoComplete='one-time-code'
        pattern='[0-9]*'
        maxLength={CODE_LENGTH + 2}
        placeholder='••••••'
        value={code}
        onChange={(event) => change(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'co_code_error' : undefined}
        disabled={busy}
      />
      {error && (
        <p id='co_code_error' className='co_code_error' role='alert'>
          {error}
        </p>
      )}
      <button
        type='submit'
        className='ob_btn is_cta'
        disabled={busy || code.length !== CODE_LENGTH}
      >
        {busy && <FaSpinner className='fa-spin' />}
        {busy ? 'Vérification…' : 'Valider le code'}
      </button>
    </form>
  )
}

export default EmailCodeForm
