import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useMemo, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuArrowLeft, LuCheck, LuCreditCard, LuLock } from 'react-icons/lu'

import AccountAPI, { AccountError } from '@/api/account.api'
import { Product } from '@/api/models/product'
import { Button, Checkbox, Label } from '@/components/Adhesion/lv/ui'
import { planName } from '@/components/Adhesion/plans'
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
}

type ConsentKey = 'cgu' | 'cgv' | 'charte' | 'confidentialite' | 'mentions'

const CONSENTS: Array<[ConsentKey, string, string, string]> = [
  ['cgu', 'J’accepte les ', '/cgu', 'Conditions générales d’utilisation'],
  ['cgv', 'J’accepte les ', '/cgv', 'Conditions générales de vente'],
  ['charte', 'J’accepte la ', '/charte-pro', 'Charte professionnelle'],
  [
    'confidentialite',
    'J’ai pris connaissance de la ',
    '/confidentialite',
    'Politique de confidentialité',
  ],
  [
    'mentions',
    'J’ai pris connaissance des ',
    '/mentions-legales',
    'Mentions légales',
  ],
]

const NOTHING_TICKED: Record<ConsentKey, boolean> = {
  cgu: false,
  cgv: false,
  charte: false,
  confidentialite: false,
  mentions: false,
}

export const CheckoutBody = ({ plan, embedded = false }: Props) => {
  const router = useRouter()
  const { session, loading } = useSession()
  const name = planName(plan.slug, plan.displayName)

  const [country, setCountry] = useState<string | null | undefined>(undefined)
  const [choice, setChoice] = useState<string>('')
  const [consents, setConsents] = useState(NOTHING_TICKED)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')

  // The payment belongs to a cabinet that already exists: the form comes first.
  useEffect(() => {
    if (loading) return
    // Paying belongs to a cabinet: anyone else (no session, or a client account)
    // starts at the form.
    if (!session || session.accountType?.toUpperCase() !== 'PRO') {
      if (embedded) return
      router.replace(
        `/adhesion?plan=${encodeURIComponent(
          plan.slug === 'plan-oustad' ? 'access-plus' : plan.slug,
        )}#inscription`,
      )
      return
    }
    AccountAPI.getMine()
      .then((mine) => setCountry(toProfileForm(mine).address.country))
      .catch(() => setCountry(null))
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
  const accepted = Object.values(consents).every(Boolean)
  const waiting = loading || !session || country === undefined

  const pay = async () => {
    if (!selected || !accepted || paying) return
    setError('')
    setPaying(true)
    try {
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
    <div className={embedded ? '' : 'bg-secondary/40 pb-16'}>
      {!embedded && (
        <section className='bg-qanoune-banner py-10 text-primary-foreground'>
          <div className='mx-auto max-w-5xl px-4 md:px-6'>
            <p className='text-sm text-primary-foreground/80'>
              Adhésion professionnelle
            </p>
            <h1 className='h1-title mt-2'>Votre plan {name}</h1>
            <p className='mt-3 text-primary-foreground/85'>
              Choisissez votre rythme de paiement.
            </p>
          </div>
        </section>
      )}

      <div
        className={
          embedded
            ? 'grid gap-6'
            : 'mx-auto grid max-w-5xl gap-8 px-4 py-8 md:grid-cols-[minmax(0,1fr)_18rem] md:px-6'
        }
      >
        <div className='min-w-0'>
          {waiting ? (
            <p className='flex items-center gap-2 text-sm text-muted-foreground'>
              <FaSpinner className='animate-spin' /> Un instant…
            </p>
          ) : options.length === 0 ? (
            <div role='alert' className='space-y-3'>
              <h2 className='h3-title text-primary-deep'>
                Cette offre n’est pas encore proposée pour votre pays
              </h2>
              <p className='text-sm text-muted-foreground'>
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
                className='mt-4 grid gap-3 sm:grid-cols-2'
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
                        setConsents(NOTHING_TICKED)
                      }}
                      className={cx(
                        'h-auto min-w-0 flex-col items-start gap-1 whitespace-normal rounded-lg p-4 text-left',
                        option.unavailable && 'opacity-60',
                        on
                          ? 'border-primary bg-primary-soft text-primary-deep'
                          : 'border-border bg-card text-foreground',
                      )}
                    >
                      <span className='flex w-full items-center justify-between font-semibold'>
                        {option.title}
                        {on && <LuCheck />}
                      </span>
                      <span className='text-xl font-semibold'>
                        {money(option.amount, option.currency)}{' '}
                        <span className='text-sm font-normal'>
                          {option.per}
                        </span>
                      </span>
                      {option.unavailable && (
                        <span className='text-xs text-muted-foreground'>
                          {option.unavailable}
                        </span>
                      )}
                      {option.other && (
                        <span className='text-xs text-muted-foreground'>
                          {option.other}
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
                  <ul className='mt-3 space-y-3 text-sm text-muted-foreground'>
                    {termsFor(selected).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                    <li className='flex gap-2'>
                      <LuLock className='mt-0.5 size-4 shrink-0 text-primary' />
                      {secureLine(selected)}
                    </li>
                  </ul>
                </>
              )}

              <div className='qanoune-form mt-6 space-y-3'>
                {CONSENTS.map(([key, before, href, label]) => (
                  <div key={key} className='flex items-start gap-3'>
                    <Checkbox
                      id={`pro-${key}`}
                      checked={consents[key]}
                      onCheckedChange={(value) =>
                        setConsents((current) => ({ ...current, [key]: value }))
                      }
                    />
                    <Label
                      htmlFor={`pro-${key}`}
                      className='text-sm font-normal leading-relaxed'
                    >
                      {before}
                      <Link href={href}>
                        <a
                          className='text-primary underline'
                          target='_blank'
                          rel='noopener noreferrer'
                        >
                          {label}
                        </a>
                      </Link>
                      .
                    </Label>
                  </div>
                ))}
              </div>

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
                    <a className='inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium hover:bg-accent hover:text-accent-foreground'>
                      <LuArrowLeft className='size-4' /> Retour aux plans
                    </a>
                  </Link>
                )}
                <Button
                  disabled={!accepted || !selected || paying}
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
              : 'self-start rounded-lg border border-border bg-card p-6 shadow-card lg:sticky lg:top-24'
          }
        >
          <h2 className='h3-title text-primary-deep'>Récapitulatif</h2>
          <dl className='mt-5 space-y-4 text-sm'>
            <div className='flex justify-between gap-3'>
              <dt className='text-muted-foreground'>Plan</dt>
              <dd className='font-semibold'>{name}</dd>
            </div>
            {selected && (
              <>
                <div className='flex justify-between gap-3'>
                  <dt className='text-muted-foreground'>Formule</dt>
                  <dd>
                    {selected.autoRenews
                      ? 'Mensuelle'
                      : `Paiement unique · ${termText(selected.termDays)}`}
                  </dd>
                </div>
                <div className='flex justify-between gap-3'>
                  <dt className='text-muted-foreground'>Paiement</dt>
                  <dd className='text-right'>
                    {selected.autoRenews
                      ? 'Prélèvement automatique'
                      : 'En une fois'}
                  </dd>
                </div>
              </>
            )}
          </dl>
          <div className='my-5 h-px w-full bg-border' />
          {selected ? (
            <>
              <p className='text-sm text-muted-foreground'>
                {selected.autoRenews ? 'Montant par mois' : 'Total aujourd’hui'}
              </p>
              <p className='mt-2 text-3xl font-semibold text-primary-deep'>
                {money(selected.amount, selected.currency)}
              </p>
              {selected.other && (
                <p className='text-sm text-muted-foreground'>
                  ou {selected.other}
                </p>
              )}
              <p className='mt-4 text-xs leading-relaxed text-muted-foreground'>
                {selected.autoRenews
                  ? 'Puis le même montant chaque mois, jusqu’à résiliation.'
                  : `${termText(selected.termDays)} d’accès à partir de la souscription.`}
              </p>
            </>
          ) : (
            <p className='text-sm text-muted-foreground'>—</p>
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
