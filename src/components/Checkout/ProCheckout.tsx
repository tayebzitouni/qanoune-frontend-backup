import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuArrowLeft, LuCheck, LuCreditCard, LuLock } from 'react-icons/lu'

import api from '@/api'
import { FlatCountry } from '@/api/models/common'
import { Product } from '@/api/models/product'
import {
  registrationHref,
  rememberCheckoutCountry,
  rememberRegistration,
} from '@/components/Registration/registrationStore'

import { checkoutView, railForCountry, railOptions } from './checkoutTerms'

type Props = { plan: Product; countries: FlatCountry[] }

type ConsentKey = 'cgv' | 'cgu' | 'charte' | 'offre'

/**
 * The page where an offer is confirmed and paid — the design's payment page: how
 * to pay, the conditions, a box to tick, and a summary beside it.
 *
 * The only thing it asks is the country the cabinet practises in, because that
 * decides how it pays: dinars through SATIM in Algeria, euros through Mollie
 * everywhere else. The person is asked who they are once the payment has
 * succeeded. An offer that costs nothing today shows the same page with 0 € and
 * 0 DZD, asks no country, and goes straight on. What the page says about the
 * price is what the back end then charges: both read the plan and the country.
 */
const ProCheckout = ({ plan, countries }: Props) => {
  const router = useRouter()
  const options = railOptions(plan)
  const [country, setCountry] = useState('')
  // One box per document, each on its own line: what is accepted is what is
  // recorded, document by document, once the account exists.
  const [accepted, setAccepted] = useState<Record<ConsentKey, boolean>>({
    cgv: false,
    cgu: false,
    charte: false,
    offre: false,
  })
  const tick = (key: ConsentKey, value: boolean) =>
    setAccepted((current) => ({ ...current, [key]: value }))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const rail = railForCountry(country)
  const view = checkoutView(plan, rail)
  const needsCountry = view.payable && !rail
  const allAccepted =
    accepted.cgv &&
    accepted.cgu &&
    accepted.charte &&
    // The conditions of the offer are only there to read when it is paid for.
    (!view.payable || accepted.offre)
  const disabled =
    !allAccepted || loading || needsCountry || Boolean(view.unavailable)

  const pay = async () => {
    if (disabled) return
    setError('')
    setLoading(true)
    try {
      const started = await api.startRegistration({
        productId: plan.id,
        ...(view.payable ? { country } : {}),
        // Staging only: /paiement?simulation=refus walks through a refused
        // payment. The back end ignores it anywhere else.
        ...(router.query.simulation === 'refus'
          ? { simulate: 'refused' as const }
          : {}),
      })

      // The form after the payment starts from the country chosen here.
      if (country) rememberCheckoutCountry(country)

      if (started.checkoutUrl) {
        window.location.assign(started.checkoutUrl)
        return
      }
      if (started.registrationToken) {
        const entry = { token: started.registrationToken, plan: plan.slug }
        rememberRegistration(entry)
        await router.push(registrationHref(entry))
        return
      }
      setError('Le paiement n’est pas disponible pour le moment.')
      setLoading(false)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Une erreur s'est produite. Veuillez contacter Qanoune",
      )
      setLoading(false)
    }
  }

  return (
    <div className='cp_page'>
      <section className='cp_hero'>
        <div className='cp_inner'>
          <p className='cp_kicker'>Adhésion professionnelle</p>
          <h1>Votre plan {view.name}</h1>
          <p className='cp_lead'>{view.hero}</p>
        </div>
      </section>

      <div className='cp_inner cp_grid'>
        <div className='cp_main'>
          {options.length > 0 && (
            <>
              <h2 className='cp_h'>Pays et mode de paiement</h2>
              <label className='cp_field' htmlFor='cp_country'>
                <span>Pays d’exercice</span>
                <select
                  id='cp_country'
                  className='cp_select'
                  value={country}
                  onChange={(event) => {
                    setCountry(event.target.value)
                    // The conditions change with the country: read them again.
                    tick('offre', false)
                  }}
                >
                  <option value='' disabled>
                    Choisissez votre pays
                  </option>
                  {countries.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.displayName}
                    </option>
                  ))}
                </select>
              </label>

              <div className='cp_rails' aria-live='polite'>
                {options.map((option) => {
                  const selected = option.rail === rail
                  return (
                    <div
                      key={option.rail}
                      className={`cp_rail${selected ? ' is_selected' : ''}${
                        rail && !selected ? ' is_dimmed' : ''
                      }`}
                    >
                      <span className='cp_rail_title'>
                        {option.title}
                        {selected && <LuCheck aria-hidden='true' />}
                      </span>
                      <span className='cp_rail_price'>{option.price}</span>
                      <span className='cp_rail_detail'>{option.detail}</span>
                    </div>
                  )
                })}
              </div>
              <p className='cp_note'>
                {rail
                  ? 'Le paiement correspond à votre pays d’exercice.'
                  : 'Choisissez votre pays : il détermine le mode de paiement — SATIM en Algérie, Mollie partout ailleurs.'}
              </p>
            </>
          )}

          <h2 className='cp_h cp_h_terms'>
            {view.payable ? 'Conditions de paiement' : 'Conditions de l’offre'}
          </h2>
          <ul className='cp_terms'>
            {view.terms.map((line) => (
              <li key={line}>{line}</li>
            ))}
            {view.payable && !view.unavailable && (
              <li className='cp_secure'>
                <LuLock aria-hidden='true' />
                <span>
                  Paiement sécurisé : aucune donnée bancaire n’est saisie sur
                  cette page.
                </span>
              </li>
            )}
          </ul>

          <div className='cp_consents'>
            <label className='cp_check'>
              <input
                type='checkbox'
                checked={accepted.cgv}
                onChange={(event) => tick('cgv', event.target.checked)}
              />
              <span>
                J’ai lu les conditions générales de vente (
                <Link href='/cgv'>
                  <a target='_blank' rel='noopener noreferrer'>
                    CGV
                  </a>
                </Link>
                ).
              </span>
            </label>
            <label className='cp_check'>
              <input
                type='checkbox'
                checked={accepted.cgu}
                onChange={(event) => tick('cgu', event.target.checked)}
              />
              <span>
                J’ai lu les conditions générales d’utilisation (
                <Link href='/cgu'>
                  <a target='_blank' rel='noopener noreferrer'>
                    CGU
                  </a>
                </Link>
                ).
              </span>
            </label>
            <label className='cp_check'>
              <input
                type='checkbox'
                checked={accepted.charte}
                onChange={(event) => tick('charte', event.target.checked)}
              />
              <span>
                J’accepte la{' '}
                <Link href='/charte-pro'>
                  <a target='_blank' rel='noopener noreferrer'>
                    charte professionnelle
                  </a>
                </Link>
                .
              </span>
            </label>
            {view.payable && !view.unavailable && (
              <label className='cp_check'>
                <input
                  type='checkbox'
                  checked={accepted.offre}
                  onChange={(event) => tick('offre', event.target.checked)}
                />
                <span>J’ai lu les conditions de paiement de cette offre.</span>
              </label>
            )}
          </div>

          {error && (
            <p className='cp_error' role='alert'>
              {error}
            </p>
          )}

          <div className='cp_actions'>
            <Link href='/signup'>
              <a className='cp_back'>
                <LuArrowLeft aria-hidden='true' /> Retour aux plans
              </a>
            </Link>
            <button
              type='button'
              className='cp_pay'
              disabled={disabled}
              onClick={pay}
            >
              {loading ? (
                <FaSpinner className='fa-spin' />
              ) : (
                <LuCreditCard aria-hidden='true' />
              )}
              {loading ? 'Un instant…' : view.button}
            </button>
          </div>
        </div>

        <aside className='cp_summary'>
          <h2 className='cp_h'>Récapitulatif</h2>
          <dl className='cp_dl'>
            <div>
              <dt>Plan</dt>
              <dd>{view.name}</dd>
            </div>
            <div>
              <dt>Formule</dt>
              <dd>{view.formula}</dd>
            </div>
            {view.payment && (
              <div>
                <dt>Paiement</dt>
                <dd>{view.payment}</dd>
              </div>
            )}
          </dl>
          <div className='cp_total'>
            <span>{view.totalLabel}</span>
            <strong>{view.total}</strong>
            {view.other && <small>{view.other}</small>}
            {view.totalNote && <p>{view.totalNote}</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default ProCheckout
