import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useMemo, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuArrowLeft, LuCheck, LuCreditCard, LuLock } from 'react-icons/lu'

import AccountAPI, { AccountError } from '@/api/account.api'
import { Product } from '@/api/models/product'
import { Button } from '@/components/Adhesion/lv/ui'
import { PLAN_CONTENT, planName } from '@/components/Adhesion/plans'
import { toProfileForm } from '@/components/EspacePro/profileMapping'
import LvRoot from '@/components/Lv/LvRoot'
import { cx } from '@/components/Lv/ui'
import { useSession } from '@/components/session/SessionProvider'

import {
  money,
  PayOption,
  payOptions,
  railOf,
  secureLine,
  termsFor,
  termText,
} from './periods'

type Props = {
  plan: Product
  /**
   * Drawn inside another card (the last step of the sign-up form): no banner, one
   * column, and the person is already known to be a cabinet.
   */
  embedded?: boolean
  /** Country from the sign-up form, so embedded checkout does not hang on getMine. */
  countryHint?: string | null
}

export const CheckoutBody = ({
  plan,
  embedded = false,
  countryHint,
}: Props) => {
  const router = useRouter()
  const { session, pending, loading, refresh } = useSession()
  const name = planName(plan.slug, plan.displayName)
  const content = PLAN_CONTENT[plan.slug]

  const [country, setCountry] = useState<string | null | undefined>(undefined)
  const [choice, setChoice] = useState<string>('')
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')

  // The payment belongs to a cabinet that already exists: the form comes first.
  useEffect(() => {
    if (loading) return
    // Paying belongs to a cabinet: anyone else (no session, or a client account)
    // starts at the form — unless we are embedded, where hanging forever is worse.
    if (!session || session.accountType?.toUpperCase() !== 'PRO') {
      if (embedded) {
        setCountry(countryHint ?? null)
        return
      }
      router.replace(
        `/adhesion?plan=${encodeURIComponent(
          plan.slug === 'plan-oustad' ? 'access-plus' : plan.slug,
        )}#inscription`,
      )
      return
    }
    if (countryHint) {
      setCountry(countryHint)
    }
    AccountAPI.getMine()
      .then((mine) => {
        const fromProfile = toProfileForm(mine).address.country
        setCountry(fromProfile || countryHint || null)
      })
      .catch(() => setCountry(countryHint ?? null))
    // Read once, when the session is known.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, session])

  const rail = railOf(country)
  const options = useMemo<PayOption[]>(
    () => (country === undefined ? [] : payOptions(plan, rail)),
    [plan, rail, country],
  )

  // What the address asked for, else the first (an annual payment where there is one).
  const asked =
    typeof router.query.periodicite === 'string' ? router.query.periodicite : ''
  useEffect(() => {
    if (!options.length) return
    const wanted =
      options.find(
        (option) =>
          (asked === 'annuel' && option.key === 'annual') ||
          (asked === 'mensuel' && option.key === 'monthly'),
      ) ?? options[0]
    const open = options.filter((option) => !option.unavailable)
    const target = wanted.unavailable ? open[0] : wanted
    setChoice((current) =>
      open.some((option) => option.key === current)
        ? current
        : target?.key ?? '',
    )
  }, [options, asked])

  const selected = options.find((option) => option.key === choice)
  const monthly = options.find((option) => option.key === 'monthly')
  const annual = options.find((option) => option.key === 'annual')
  const yearlyMonthlyTotal = monthly ? monthly.amount * 12 : 0
  const annualSavings =
    annual?.currency === 'EUR' ? yearlyMonthlyTotal - annual.amount : 0
  const needsSession = !session || session.accountType?.toUpperCase() !== 'PRO'
  const waiting = loading || country === undefined

  const pay = async () => {
    if (!selected || paying) return
    setError('')
    setPaying(true)
    try {
      let active = session
      if (!active || active.accountType?.toUpperCase() !== 'PRO') {
        active = await refresh()
      }
      if (!active || active.accountType?.toUpperCase() !== 'PRO') {
        setError(
          pending
            ? 'Confirmez votre adresse e-mail avec le code reçu avant de payer.'
            : 'Reconnectez-vous pour finaliser le paiement.',
        )
        setPaying(false)
        return
      }
      window.location.assign(
        await AccountAPI.changePlan(plan.id, selected.period),
      )
    } catch (caught) {
      setError(
        caught instanceof AccountError
          ? caught.message
          : 'Le paiement n’a pas pu être préparé. Réessayez dans un instant.',
      )
      setPaying(false)
    }
  }

  return (
    <div
      data-embedded-checkout={embedded || undefined}
      className={embedded ? '' : 'bg-[#f8f8fc] pb-16'}
    >
      {!embedded && (
        <section className='bg-qanoune-banner py-10 text-primary-foreground'>
          <div className='mx-auto max-w-5xl px-4 md:px-6'>
            <p className='text-sm text-white/80'>Adhésion professionnelle</p>
            <h1 className='h1-title mt-2 text-white'>Votre plan {name}</h1>
            <p className='mt-3 text-white/90'>
              {rail === 'dzd'
                ? options.some((option) => option.annualTotal)
                  ? 'Engagement annuel, paiement en deux fois.'
                  : 'Choisissez votre durée de souscription en dinars.'
                : 'Choisissez votre rythme de paiement.'}
            </p>
          </div>
        </section>
      )}

      <div
        className={
          embedded
            ? 'grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8'
            : 'mx-auto grid max-w-5xl gap-8 px-4 py-8 md:grid-cols-[minmax(0,1fr)_18rem] md:px-6'
        }
      >
        <div className='min-w-0'>
          {waiting ? (
            <p className='flex items-center gap-2 text-sm text-[#5c5672]'>
              <FaSpinner className='animate-spin' /> Un instant…
            </p>
          ) : embedded && needsSession ? (
            <div role='alert' className='space-y-3'>
              <h2 className='h3-title text-primary-deep'>
                {pending
                  ? 'Confirmez votre adresse e-mail'
                  : 'Reconnectez-vous pour payer'}
              </h2>
              <p className='text-sm text-[#5c5672]'>
                {pending
                  ? 'Le paiement Access Plus n’est possible qu’après confirmation du code reçu par e-mail.'
                  : 'Votre session n’est plus active. Connectez-vous pour finaliser le paiement.'}
              </p>
              <div className='flex flex-wrap gap-3'>
                <Button
                  className='rounded-full'
                  onClick={() => {
                    void refresh()
                  }}
                >
                  Réessayer
                </Button>
                <Button
                  variant='outline'
                  className='rounded-full'
                  onClick={() =>
                    router.push(
                      `/paiement?plan=${encodeURIComponent(plan.slug)}`,
                    )
                  }
                >
                  Ouvrir la page de paiement
                </Button>
              </div>
            </div>
          ) : options.length === 0 ? (
            <div role='alert' className='space-y-3'>
              <h2 className='h3-title text-primary-deep'>
                Cette offre n’est pas encore proposée pour votre pays
              </h2>
              <p className='text-sm text-[#5c5672]'>
                Aucun tarif n’est défini pour votre mode de paiement. Écrivez à
                l’équipe Qanoune : nous trouverons la bonne formule.
              </p>
              <Button
                variant='outline'
                className='rounded-full'
                onClick={() => router.push('/espace-pro')}
              >
                Retour à mon espace
              </Button>
            </div>
          ) : (
            <>
              <h2 className='h3-title text-primary-deep'>
                Fréquence de paiement
              </h2>
              <div
                className={cx(
                  'mt-4 grid gap-3',
                  options.length > 1 && 'sm:grid-cols-2',
                )}
                role='group'
                aria-label='Fréquence de paiement'
              >
                {options.map((option) => {
                  const on = option.key === choice
                  return (
                    <Button
                      key={option.key}
                      variant='outline'
                      aria-pressed={on}
                      disabled={Boolean(option.unavailable)}
                      onClick={() => {
                        setChoice(option.key)
                      }}
                      className={cx(
                        'h-auto min-h-[8rem] min-w-0 flex-col items-start justify-center gap-1 whitespace-normal rounded-2xl p-4 text-left shadow-sm',
                        option.unavailable && 'opacity-60',
                        on
                          ? 'border-primary bg-primary-soft text-primary-deep'
                          : 'border-[#e4dff3] bg-white text-[#1f1833]',
                      )}
                    >
                      <span className='flex w-full items-center justify-between font-semibold'>
                        {option.title}
                        {on && <LuCheck />}
                      </span>
                      <span className='text-xl font-semibold'>
                        {money(
                          option.annualTotal ?? option.amount,
                          option.currency,
                        )}{' '}
                        <span className='text-sm font-normal text-[#5c5672]'>
                          {option.per}
                        </span>
                      </span>
                      {option.key === 'annual' && annualSavings > 0 && (
                        <span className='rounded-full bg-primary-soft px-2 py-1 text-xs font-semibold text-primary-deep'>
                          Économisez {money(annualSavings, 'EUR')} ·{' '}
                          {new Intl.NumberFormat('fr-FR', {
                            style: 'percent',
                            maximumFractionDigits: 1,
                          }).format(annualSavings / yearlyMonthlyTotal)}
                        </span>
                      )}
                      {option.unavailable && (
                        <span className='text-xs text-[#5c5672]'>
                          {option.unavailable}
                        </span>
                      )}
                      {!option.unavailable && (
                        <span className='text-xs font-normal text-[#5c5672]'>
                          {option.annualTotal
                            ? `2 × ${money(option.amount, option.currency)} · une tranche tous les 6 mois`
                            : option.autoRenews
                              ? 'Carte internationale uniquement'
                              : `Paiement en une fois pour ${termText(
                                  option.termDays,
                                )}`}
                        </span>
                      )}
                    </Button>
                  )
                })}
              </div>

              {selected && (
                <>
                  <h2 className='h3-title mt-7 text-primary-deep'>
                    Conditions de paiement
                  </h2>
                  <ul className='mt-3 space-y-3 rounded-xl bg-white p-4 text-sm leading-relaxed text-[#3d3754]'>
                    {termsFor(selected).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                    <li className='flex gap-2'>
                      <LuLock className='mt-0.5 size-4 shrink-0 text-primary' />
                      <span>{secureLine(selected)}</span>
                    </li>
                  </ul>
                </>
              )}

              {/*
               * No acceptance boxes here: the CGU, the CGV, the charter, the privacy
               * policy and the legal notice were accepted in the sign-up form, which
               * comes before the payment. The page only reminds which terms apply.
               */}
              {!embedded && (
                <p className='mt-6 text-xs leading-relaxed text-[#5c5672]'>
                  Ce paiement est soumis aux{' '}
                  <Link href='/cgv'>
                    <a
                      className='font-medium text-primary underline'
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      conditions générales de vente
                    </a>
                  </Link>
                  , acceptées lors de votre inscription.
                </p>
              )}

              {error && (
                <p
                  role='alert'
                  className='mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive'
                >
                  {error}
                </p>
              )}

              <div className='mt-6 flex flex-wrap items-center justify-between gap-3'>
                {embedded ? (
                  <span />
                ) : (
                  <Link href='/adhesion#plans'>
                    <a className='inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium text-[#3d3754] hover:bg-[#f4f2fb]'>
                      <LuArrowLeft className='size-4' /> Retour aux plans
                    </a>
                  </Link>
                )}
                <Button
                  disabled={!selected || paying}
                  onClick={pay}
                  className='h-auto whitespace-normal py-3'
                >
                  {paying ? (
                    <FaSpinner className='animate-spin' />
                  ) : (
                    <LuCreditCard />
                  )}
                  {paying
                    ? 'Un instant…'
                    : `Payer ${
                        selected
                          ? money(selected.amount, selected.currency)
                          : ''
                      }`}
                </Button>
              </div>
            </>
          )}
        </div>

        <aside
          className={
            embedded
              ? 'rounded-lg border border-border bg-card p-6'
              : 'self-start rounded-2xl border border-[#e4dff3] bg-white p-6 shadow-sm lg:sticky lg:top-24'
          }
        >
          <h2 className='h3-title text-primary-deep'>Récapitulatif</h2>
          <dl className='mt-5 space-y-4 text-sm text-[#1f1833]'>
            <div className='flex justify-between gap-3'>
              <dt className='text-[#5c5672]'>Plan</dt>
              <dd className='font-semibold'>{name}</dd>
            </div>
            {selected && (
              <>
                <div className='flex justify-between gap-3'>
                  <dt className='text-[#5c5672]'>Formule</dt>
                  <dd>
                    {selected.annualTotal
                      ? 'Annuelle · engagement 1 an'
                      : selected.autoRenews
                        ? 'Mensuelle'
                        : `Paiement unique · ${termText(selected.termDays)}`}
                  </dd>
                </div>
                <div className='flex justify-between gap-3'>
                  <dt className='text-[#5c5672]'>Paiement</dt>
                  <dd className='text-right'>
                    {selected.annualTotal
                      ? 'En deux fois (DZD)'
                      : selected.autoRenews
                        ? 'Carte internationale'
                        : selected.currency === 'DZD'
                          ? 'En une fois (DZD)'
                          : 'En une fois'}
                  </dd>
                </div>
              </>
            )}
          </dl>
          <div className='my-5 h-px w-full bg-[#e4dff3]' />
          {selected ? (
            <>
              <p className='text-sm text-[#5c5672]'>
                {selected.annualTotal
                  ? 'Total sur 6 mois · première tranche'
                  : selected.autoRenews
                    ? 'Montant par mois'
                    : 'Total aujourd’hui'}
              </p>
              <p className='mt-2 text-3xl font-semibold text-primary-deep'>
                {money(selected.amount, selected.currency)}
              </p>
              <p className='mt-4 text-xs leading-relaxed text-[#5c5672]'>
                {selected.annualTotal
                  ? `Première tranche aujourd’hui pour 6 mois d’accès. Seconde tranche de ${money(selected.amount, selected.currency)} à l’échéance des 6 mois. Total annuel : ${money(selected.annualTotal, selected.currency)}.`
                  : selected.autoRenews
                    ? 'Puis le même montant chaque mois, jusqu’à résiliation.'
                    : `${termText(
                        selected.termDays,
                      )} d’accès à partir de la souscription.`}
              </p>
            </>
          ) : (
            <p className='text-sm text-[#5c5672]'>—</p>
          )}
          {content && (
            <div className='mt-5 border-t border-[#e4dff3] pt-5 text-sm'>
              <h3 className='font-semibold text-primary-deep'>
                Inclus dans votre plan
              </h3>
              {content.intro && (
                <p className='mt-1 text-xs text-[#5c5672]'>{content.intro}</p>
              )}
              <ul className='mt-3 space-y-2 text-xs leading-relaxed text-[#1f1833]'>
                {content.avantages.map((benefit) => (
                  <li key={benefit} className='flex gap-2'>
                    <LuCheck
                      className='mt-0.5 size-3.5 shrink-0 text-primary'
                      aria-hidden='true'
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

/** The payment page of the design, for a cabinet that has filled in its form. */
const ProCheckoutLv = (props: Props) => (
  <LvRoot siteBackground>
    <CheckoutBody {...props} />
  </LvRoot>
)

export default ProCheckoutLv
