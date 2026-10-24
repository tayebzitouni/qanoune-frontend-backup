import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuArrowLeft, LuCheck, LuCreditCard, LuLock } from 'react-icons/lu'

import api from '@/api'
import { PaymentRail } from '@/api/models/auth'
import { Product } from '@/api/models/product'
import {
  registrationHref,
  rememberRegistration,
} from '@/components/Registration/registrationStore'

import { checkoutView, defaultRail, railOptions } from './checkoutTerms'

type Props = { plan: Product }

/**
 * The page where an offer is confirmed and paid — the design's payment page: how
 * to pay, the conditions, a box to tick, and a summary beside it.
 *
 * It asks nothing about the person. Choosing the way to pay (euros or dinars)
 * decides the gateway; the person is asked who they are once the payment has
 * succeeded. An offer that costs nothing today shows the same page with 0 € and
 * 0 DZD and goes straight on. What the page says about the price is what the back
 * end then charges: both read the plan.
 */
const ProCheckout = ({ plan }: Props) => {
  const router = useRouter()
  const options = railOptions(plan)
  const [rail, setRail] = useState<PaymentRail>(defaultRail(plan))
  const [accepted, setAccepted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const view = checkoutView(plan, rail)
  const disabled = !accepted || loading || Boolean(view.unavailable)

  const pay = async () => {
    if (disabled) return
    setError('')
    setLoading(true)
    try {
      const started = await api.startRegistration({
        productId: plan.id,
        rail,
        // Staging only: /paiement?simulation=refus walks through a refused
        // payment. The back end ignores it anywhere else.
        ...(router.query.simulation === 'refus'
          ? { simulate: 'refused' as const }
          : {}),
      })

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
              <h2 className='cp_h'>Mode de paiement</h2>
              <div
                className='cp_rails'
                role='group'
                aria-label='Mode de paiement'
              >
                {options.map((option) => {
                  const selected = option.rail === rail
                  return (
                    <button
                      key={option.rail}
                      type='button'
                      className={`cp_rail${selected ? ' is_selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => {
                        setRail(option.rail)
                        setAccepted(false)
                      }}
                    >
                      <span className='cp_rail_title'>
                        {option.title}
                        {selected && <LuCheck aria-hidden='true' />}
                      </span>
                      <span className='cp_rail_price'>{option.price}</span>
                      <span className='cp_rail_detail'>{option.detail}</span>
                    </button>
                  )
                })}
              </div>
              {options.length > 1 && (
                <p className='cp_note'>
                  En euros, l’abonnement est prélevé automatiquement à chaque
                  échéance ; en dinars, le paiement est unique et se renouvelle
                  à la main, avec des rappels.
                </p>
              )}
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

          <label className='cp_check'>
            <input
              type='checkbox'
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
            />
            <span>
              J’ai lu les{' '}
              <Link href='/cgv'>
                <a target='_blank' rel='noopener noreferrer'>
                  CGV
                </a>
              </Link>
              , les{' '}
              <Link href='/cgu'>
                <a target='_blank' rel='noopener noreferrer'>
                  CGU
                </a>
              </Link>{' '}
              et la{' '}
              <Link href='/charte-pro'>
                <a target='_blank' rel='noopener noreferrer'>
                  charte professionnelle
                </a>
              </Link>
              {view.payable ? ', ainsi que les conditions de cette offre' : ''}.
            </span>
          </label>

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
