import React, { useEffect, useState } from 'react'
import { LuCheck } from 'react-icons/lu'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { Product } from '@/api/models/product'
import { planPriceDisplay } from '@/api/planPricing'
import SuitsAPI, { SuitsApplication } from '@/api/suits.api'
import { PLAN_CONTENT, planName } from '@/components/Adhesion/plans'
import { meetingText } from '@/components/Admin/suitsView'
import SuitsBookingDialog from '@/components/EspacePro/SuitsBookingDialog'
import { Skeletons, cx } from '@/components/Lv/ui'

/*
 * The three membership plans, as drawn in the Figma design: an indigo panel with
 * the plan's name and price on the left, what it includes on the right, and an
 * orange ribbon in the corner.
 *
 * Names, prices and what each plan includes come from the catalogue (the same
 * products the signup page sells), not from the design's sample copy — a price
 * written into the page would drift the day the tariff changes.
 */

const ORDER = ['plan-marhaba', 'plan-oustad', 'plan-suits']

const RIBBON: Record<string, string> = {
  'plan-marhaba': 'Offert',
  'plan-oustad': 'Populaire',
  'plan-suits': 'Exclusif',
}

/** Where a cabinet's Suits request stands, in words, and what it can do about it. */
const suitsStanding = (
  application: SuitsApplication,
): { text: string; payUrl: string | null } => {
  switch (application.status) {
    case 'requested':
      return {
        text: `Rendez-vous d’étude : ${meetingText(
          application.meetingAt,
        )}. En attente de l’équipe Qanoune.`,
        payUrl: null,
      }
    case 'meeting_done':
      return {
        text: 'Rendez-vous effectué : l’équipe Qanoune étudie votre demande.',
        payUrl: null,
      }
    case 'accepted':
      return {
        text: 'Votre demande est acceptée : le lien de paiement vous est envoyé par e-mail.',
        payUrl: null,
      }
    case 'payment_sent':
      return {
        text: 'Votre demande est acceptée. Réglez votre abonnement pour activer le plan Suits.',
        payUrl: application.payUrl,
      }
    case 'paid':
      return { text: 'Votre abonnement Suits est réglé.', payUrl: null }
    default:
      return {
        text: 'Votre demande n’a pas été retenue. Vous gardez votre plan actuel.',
        payUrl: null,
      }
  }
}

const PlanCard = ({
  plan,
  current,
  working,
  onChange,
  suits,
  rank,
  currentRank,
}: {
  plan: Product
  current: boolean
  working: boolean
  onChange: (plan: Product) => void
  suits: SuitsApplication | null
  /** Where this plan stands among the three, and where the cabinet's own does. */
  rank: number
  currentRank: number
}) => {
  const price = planPriceDisplay(plan)
  const included =
    PLAN_CONTENT[plan.slug]?.avantages.slice(0, 5) ??
    (plan.features ?? []).map((feature) => feature.displayName)

  return (
    <article className='relative flex min-h-[220px] overflow-hidden rounded-[24px] bg-white shadow-[0_8px_30px_-12px_rgba(44,23,153,0.3)]'>
      <div className='relative flex w-[38%] shrink-0 flex-col items-center justify-center gap-3 rounded-r-[110px] bg-[#2a0ac3] px-4 py-6 text-center text-white'>
        <h3 className='text-xl font-bold uppercase leading-tight'>
          {planName(plan.slug, plan.displayName)}
        </h3>
        <div className='grid min-h-20 min-w-20 place-items-center rounded-full bg-[#e82499] px-3 py-2 text-center text-sm font-semibold leading-snug'>
          <span>
            <span className='block'>{price.main}</span>
            {price.sub && (
              <span className='block text-[0.7rem] font-medium opacity-85'>
                {price.sub}
              </span>
            )}
          </span>
        </div>
      </div>

      <div className='flex min-w-0 flex-1 flex-col justify-center gap-4 p-6 pr-14'>
        {(PLAN_CONTENT[plan.slug]?.accroche || plan.subtitle) && (
          <p className='text-sm text-[#0f0a3c]'>
            {PLAN_CONTENT[plan.slug]?.accroche ?? plan.subtitle}
          </p>
        )}
        {price.detail && (
          <p className='text-xs text-[#6b6790]'>{price.detail}</p>
        )}
        {included.length > 0 && (
          <ul className='space-y-1.5'>
            {included.map((item) => (
              <li key={item} className='flex items-start gap-2 text-sm'>
                <span className='mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#2c1799] text-white'>
                  <LuCheck className='size-2.5' />
                </span>
                {item}
              </li>
            ))}
          </ul>
        )}
        {plan.slug === 'plan-suits' && suits && (
          <p className='rounded-xl bg-[#f6f5ff] p-3 text-xs leading-relaxed text-[#1b1178]'>
            {suitsStanding(suits).text}
          </p>
        )}
        {current ? (
          <span className='w-fit rounded-full bg-[#2c1799] px-8 py-2.5 text-sm font-semibold text-white'>
            Vous êtes ici
          </span>
        ) : plan.slug === 'plan-suits' && suits ? (
          suitsStanding(suits).payUrl ? (
            <a
              href={suitsStanding(suits).payUrl as string}
              className='w-fit rounded-full bg-gradient-to-r from-[#e82499] to-[#2a0ac3] px-8 py-2.5 text-sm font-bold italic text-white hover:opacity-90'
            >
              Régler mon abonnement
            </a>
          ) : null
        ) : rank < currentRank || rank === 0 ? (
          // Going back is not offered, and Access is the welcome offer of a new
          // cabinet: a cabinet that has had a plan cannot take it again.
          <p className='text-xs text-[#6b6790]'>
            {rank === 0
              ? 'Offre de bienvenue réservée aux nouveaux cabinets.'
              : 'Votre plan actuel est supérieur à celui-ci.'}
          </p>
        ) : (
          <button
            type='button'
            disabled={working}
            onClick={() => onChange(plan)}
            className='w-fit rounded-full bg-gradient-to-r from-[#e82499] to-[#2a0ac3] px-8 py-2.5 text-sm font-bold italic text-white hover:opacity-90'
          >
            {working
              ? 'Préparation…'
              : plan.slug === 'plan-suits'
                ? 'Réserver mon rendez-vous'
                : 'Passer à ce plan'}
          </button>
        )}
      </div>

      <span
        aria-hidden='true'
        className='absolute -right-12 bottom-6 w-44 rotate-[-45deg] bg-[#f29100] py-1 text-center text-sm font-bold text-white'
      >
        {RIBBON[plan.slug] ?? ''}
      </span>
    </article>
  )
}

const PlansSection = ({
  current,
  profession,
}: {
  current: string | null
  profession: string
}) => {
  const [plans, setPlans] = useState<Product[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [working, setWorking] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [suits, setSuits] = useState<SuitsApplication | null>(null)
  const [booking, setBooking] = useState(false)

  useEffect(() => {
    let cancelled = false
    SuitsAPI.mine()
      .then((application) => {
        if (!cancelled) setSuits(application)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  const currentRank = ORDER.indexOf(current ?? '')

  useEffect(() => {
    let cancelled = false
    api
      .getProducts({ market: AccountType.PRO })
      .then((result) => {
        if (cancelled) return
        setPlans(
          result.items
            .filter((item) => ORDER.includes(item.slug))
            .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug)),
        )
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Access Plus is paid on its own page, where a month or a year is chosen; Suits
  // starts with the request (a meeting with the team, booked over this page),
  // never with a payment.
  const changePlan = (plan: Product) => {
    if (plan.slug === 'plan-suits') {
      setBooking(true)
      return
    }
    setWorking(plan.id)
    setPaymentError('')
    window.location.assign(`/paiement?plan=${encodeURIComponent(plan.slug)}`)
  }

  return (
    <div>
      <div className='mx-auto mb-8 max-w-xl text-center'>
        <h2 className='text-3xl leading-tight text-[#0f0a3c]'>
          Trois plans d’adhésion pour nos{' '}
          <strong className='font-bold'>cabinets partenaires</strong>
        </h2>
        <span
          aria-hidden='true'
          className='mx-auto mt-3 block h-1 w-24 rounded-full bg-[#f29100]'
        />
      </div>

      {!plans && !failed && <Skeletons count={3} />}
      {failed && (
        <p className='text-center text-sm text-muted-foreground'>
          Les plans n’ont pas pu être chargés. Réessayez dans un instant.
        </p>
      )}
      {paymentError && (
        <p className='mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800'>
          {paymentError}
        </p>
      )}
      {plans && (
        <div className={cx('space-y-6')}>
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              current={plan.slug === current}
              working={working === plan.id}
              onChange={changePlan}
              suits={suits}
              rank={ORDER.indexOf(plan.slug)}
              currentRank={currentRank}
            />
          ))}
        </div>
      )}
      {booking && (
        <SuitsBookingDialog
          profession={profession}
          onClose={() => setBooking(false)}
          onBooked={setSuits}
        />
      )}
      <p className='mt-6 text-center text-xs text-muted-foreground'>
        Le prix et le moyen de paiement sont déterminés par Qanoune selon votre
        pays. Votre plan actuel reste actif jusqu’à la confirmation du paiement.
      </p>
    </div>
  )
}

export default PlansSection
