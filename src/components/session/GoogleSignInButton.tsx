import React, { useCallback, useEffect, useRef, useState } from 'react'

/**
 * "Continuer avec Google".
 *
 * A plain button that opens Google's account chooser: it never signs in the
 * account the browser happens to be using. The person picks the account they want
 * (or adds another), and Google hands the page an access token, which the site's
 * back end checks with Google (the page never trusts it). The button only exists
 * when the site knows which Google application it is
 * (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`); without it nothing is drawn and nothing is
 * loaded from Google.
 */

type TokenResponse = { access_token?: string; error?: string }

type TokenClient = { requestAccessToken: (options?: object) => void }

type GoogleOAuth = {
  initTokenClient: (config: {
    client_id: string
    scope: string
    prompt?: string
    callback: (response: TokenResponse) => void
    error_callback?: (error: { type?: string }) => void
  }) => TokenClient
}

declare global {
  interface Window {
    google?: { accounts?: { oauth2?: GoogleOAuth } }
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
const SCRIPT_ID = 'google-identity-services'
const SCOPE = 'openid email profile'

export const googleSignInAvailable = Boolean(CLIENT_ID)

type Props = {
  /** Called with Google's token once the person has chosen their account. */
  onCredential: (credential: string) => void
  text?: 'continue_with' | 'signup_with' | 'signin_with'
}

const LABELS = {
  continue_with: 'Continuer avec Google',
  signup_with: 'S’inscrire avec Google',
  signin_with: 'Se connecter avec Google',
}

const GoogleMark = () => (
  <svg
    width='18'
    height='18'
    viewBox='0 0 48 48'
    aria-hidden='true'
    focusable='false'
  >
    <path
      fill='#EA4335'
      d='M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z'
    />
    <path
      fill='#4285F4'
      d='M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z'
    />
    <path
      fill='#FBBC05'
      d='M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z'
    />
    <path
      fill='#34A853'
      d='M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z'
    />
  </svg>
)

const GoogleSignInButton = ({
  onCredential,
  text = 'continue_with',
}: Props) => {
  const callback = useRef(onCredential)
  callback.current = onCredential
  const client = useRef<TokenClient | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!CLIENT_ID) return undefined
    let stopped = false

    const prepare = () => {
      const oauth = window.google?.accounts?.oauth2
      if (stopped || !oauth || client.current) return
      client.current = oauth.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        // Always the chooser: the account that is already open in the browser is
        // never picked for the person.
        prompt: 'select_account',
        callback: (response) => {
          if (response.access_token) callback.current(response.access_token)
        },
      })
      setReady(true)
    }

    if (window.google?.accounts?.oauth2) {
      prepare()
    } else {
      const existing = document.getElementById(SCRIPT_ID)
      if (existing) {
        existing.addEventListener('load', prepare)
      } else {
        const script = document.createElement('script')
        script.id = SCRIPT_ID
        script.src = 'https://accounts.google.com/gsi/client'
        script.async = true
        script.defer = true
        script.onload = prepare
        document.head.appendChild(script)
      }
    }
    return () => {
      stopped = true
    }
  }, [])

  const open = useCallback(() => {
    client.current?.requestAccessToken({ prompt: 'select_account' })
  }, [])

  if (!CLIENT_ID) return null
  return (
    <button
      type='button'
      className='gs_gbtn'
      onClick={open}
      disabled={!ready}
      aria-label={LABELS[text]}
    >
      <GoogleMark />
      <span>{LABELS[text]}</span>
    </button>
  )
}

export default GoogleSignInButton
