import Link from 'next/link'
import React, { useEffect, useId, useRef, useState } from 'react'
import { LuCheck, LuX } from 'react-icons/lu'

import {
  COOKIE_OPEN_EVENT,
  CookiePrefs,
  acceptAllPrefs,
  cookiePurposes,
  defaultCookiePrefs,
  loadCookiePrefs,
  saveCookiePrefs,
} from '@/lib/cookies'

const CookieIllustration = () => {
  const mask = `cookie-bite-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <svg
      viewBox='0 0 64 64'
      className='ck_illustration'
      aria-hidden='true'
      focusable='false'
    >
      <defs>
        <mask id={mask}>
          <rect width='64' height='64' fill='white' />
          <circle cx='52' cy='10' r='11' fill='black' />
        </mask>
      </defs>
      <circle cx='30' cy='36' r='24' fill='#f5a622' mask={`url(#${mask})`} />
      <circle cx='20' cy='28' r='3.2' fill='#1b1178' />
      <circle cx='34' cy='26' r='2.6' fill='#1b1178' />
      <circle cx='18' cy='44' r='2.8' fill='#1b1178' />
      <circle cx='32' cy='46' r='3.2' fill='#1b1178' />
      <circle cx='42' cy='38' r='2.4' fill='#1b1178' />
      <circle cx='52' cy='22' r='1.6' fill='#f5a622' />
      <circle cx='58' cy='16' r='1.2' fill='#f5a622' />
      <circle cx='46' cy='6' r='1.4' fill='#f5a622' />
    </svg>
  )
}

const PurposeToggle = ({
  label,
  value,
  onChange,
}: {
  label: string
  value: boolean
  onChange: (value: boolean) => void
}) => (
  <span role='group' aria-label={label} className='ck_toggle'>
    <button
      type='button'
      aria-pressed={!value}
      className={!value ? 'is_on' : ''}
      onClick={() => onChange(false)}
    >
      Refuser
    </button>
    <button
      type='button'
      aria-pressed={value}
      className={value ? 'is_on' : ''}
      onClick={() => onChange(true)}
    >
      Accepter
    </button>
  </span>
)

/**
 * The cookie banner, as a dialog that asks once.
 *
 * It opens on the first visit (and when the saved choice has expired or the
 * policy changed), offers accept-all / refuse / customise with equal weight to
 * accepting and refusing, and remembers the answer in the browser for six
 * months. "Gérer les cookies" (footer, cookie policy page) reopens it in the
 * customise view; closing that view without saving leaves the earlier choice
 * untouched. Nothing optional runs before the visitor has answered.
 */
const CookieConsentDialog = () => {
  const [open, setOpen] = useState(false)
  const [panel, setPanel] = useState(false)
  const [prefs, setPrefs] = useState<CookiePrefs>({ ...defaultCookiePrefs })
  const [error, setError] = useState('')
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const saved = loadCookiePrefs()
    if (saved) setPrefs(saved)
    else setOpen(true)

    const reopen = () => {
      setPrefs(loadCookiePrefs() ?? { ...defaultCookiePrefs })
      setError('')
      setPanel(true)
      setOpen(true)
    }
    window.addEventListener(COOKIE_OPEN_EVENT, reopen)
    return () => window.removeEventListener(COOKIE_OPEN_EVENT, reopen)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    dialogRef.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open, panel])

  const persist = (value: CookiePrefs) => {
    try {
      saveCookiePrefs(value)
      setPrefs(value)
      setOpen(false)
      setPanel(false)
      setError('')
    } catch {
      setError(
        'Votre navigateur empêche l’enregistrement du choix. Les finalités facultatives restent désactivées.',
      )
    }
  }

  // Tab stays inside the dialog while it is open.
  const keepFocus = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape' && panel) {
      setOpen(false)
      return
    }
    if (event.key !== 'Tab' || !dialogRef.current) return
    const focusable = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      ),
    )
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  if (!open) return null

  return (
    <div className='ck_overlay'>
      <div
        ref={dialogRef}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        aria-describedby={panel ? undefined : descId}
        tabIndex={-1}
        className='ck_dialog'
        onKeyDown={keepFocus}
      >
        {panel && (
          <button
            type='button'
            className='ck_close'
            aria-label='Fermer sans enregistrer'
            onClick={() => setOpen(false)}
          >
            <LuX />
          </button>
        )}

        <CookieIllustration />
        <h2 id={titleId} className='ck_title'>
          {panel
            ? 'Vos préférences de cookies'
            : 'Notre site web utilise des cookies'}
        </h2>

        {!panel ? (
          <div id={descId}>
            <p className='ck_text'>
              Qanoune et ses partenaires souhaitent utiliser des cookies et
              traceurs afin de stocker et lire des informations sur votre
              terminal, traiter des données personnelles (identifiants de
              navigation, données de connexion) et vous proposer des contenus et
              services adaptés.
            </p>
            <ul className='ck_purposes'>
              {cookiePurposes.map(({ key, label }) => (
                <li key={key}>{label}</li>
              ))}
            </ul>
            <p className='ck_text'>
              Vous pouvez accepter, refuser ou personnaliser votre choix à tout
              moment. Le refus n&apos;empêche pas l&apos;accès aux
              fonctionnalités essentielles du site.
            </p>
            <p className='ck_small'>
              Votre choix est conservé six mois sur ce navigateur. Vous pouvez
              le modifier à tout moment en cliquant sur « Gérer les cookies » en
              bas de chaque page. Responsable : Qanoune — contact@qanoune.com.
            </p>
          </div>
        ) : (
          <>
            <ul className='ck_list'>
              <li>
                <span className='ck_label is_strong'>
                  Cookies strictement nécessaires au fonctionnement du site
                </span>
                <span className='ck_always'>Toujours actifs</span>
              </li>
              {cookiePurposes.map(({ key, label }) => (
                <li key={key}>
                  <span className='ck_label'>{label}</span>
                  <PurposeToggle
                    label={label}
                    value={prefs[key]}
                    onChange={(value) =>
                      setPrefs((previous) => ({ ...previous, [key]: value }))
                    }
                  />
                </li>
              ))}
            </ul>
            <p className='ck_small'>
              Conformément au RGPD et à la directive ePrivacy, votre
              consentement est libre, spécifique, éclairé et révocable à tout
              moment. Aucun traceur non essentiel n’est déposé avant votre
              choix.
            </p>
          </>
        )}

        <p className='ck_more'>
          <Link href='/cookies'>
            <a onClick={() => setOpen(false)}>Informations sur les cookies</a>
          </Link>
        </p>

        {error && (
          <p role='alert' className='ck_error'>
            {error}
          </p>
        )}

        {!panel ? (
          <div className='ck_actions'>
            <button
              type='button'
              className='ck_link'
              onClick={() => setPanel(true)}
            >
              Personnaliser mes cookies
            </button>
            <div className='ck_buttons'>
              <button
                type='button'
                className='ck_btn is_secondary'
                onClick={() => persist({ ...defaultCookiePrefs })}
              >
                Je refuse
              </button>
              <button
                type='button'
                className='ck_btn is_primary'
                onClick={() => persist(acceptAllPrefs())}
              >
                <LuCheck aria-hidden='true' /> J&apos;accepte tout
              </button>
            </div>
          </div>
        ) : (
          <div className='ck_actions is_end'>
            <button
              type='button'
              className='ck_btn is_primary'
              onClick={() => persist(prefs)}
            >
              Enregistrer
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default CookieConsentDialog
