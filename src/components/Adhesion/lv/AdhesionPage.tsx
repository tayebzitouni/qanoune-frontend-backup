import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  LuArrowDown,
  LuArrowRight,
  LuCheck,
  LuChevronDown,
  LuShieldCheck,
  LuUsers,
} from 'react-icons/lu'

import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'
import { Partner } from '@/api/models/partner'
import { Product } from '@/api/models/product'
import { professionalCardPrice } from '@/api/planPricing'
import { PLAN_CONTENT, PLAN_ORDER } from '@/components/Adhesion/plans'
import LvRoot from '@/components/Lv/LvRoot'
import { cx } from '@/components/Lv/ui'

import OnboardingForm from './OnboardingForm'
import { NoteBubble, Partners, ProDemo, ReassuranceRelations } from './Sections'
import { Button, buttonClass } from './ui'

type Props = {
  plans: Product[]
  countries: FlatCountry[]
  cities: FlatCity[]
  professions: FlatProfession[]
  /** Every competence of every profession (the Suits meeting form picks from it). */
  skills: FlatSkill[]
  /** The partners the team lists for the page (none: the section is left out). */
  partners: Partner[]
  /** The plan named in the address, if any (a catalogue slug). */
  planInitial: string | null
}

const PROFESSIONS_LIST = [
  'Avocat',
  'Notaire',
  'Huissier de justice',
  'Expert-comptable',
  'Commissaire aux comptes',
]

/** Scrolls to an element of the style root: a hash cannot reach into a shadow root. */
const scrollInRoot = (from: Element | null, id: string): void => {
  const root = from?.getRootNode()
  const target =
    root instanceof ShadowRoot
      ? root.getElementById(id)
      : document.getElementById(id)
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const AdhesionBody = ({
  plans,
  countries,
  cities,
  professions,
  skills,
  partners,
  planInitial,
}: Props) => {
  const page = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState<string[]>([])
  const [requested, setRequested] = useState<{
    slug: string
    n: number
  } | null>(null)

  // Arriving on #plans / #inscription (a link, or a plan chosen elsewhere).
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, '')
    if (!id) return undefined
    const timer = window.setTimeout(() => scrollInRoot(page.current, id), 250)
    return () => window.clearTimeout(timer)
  }, [])

  const toggle = (slug: string) =>
    setExpanded((current) =>
      current.includes(slug)
        ? current.filter((entry) => entry !== slug)
        : [...current, slug],
    )

  /**
   * A plan's button. Everyone starts with the form, with that plan chosen; a
   * cabinet already signed in goes straight to what comes next for it.
   */
  const choose = useCallback((slug: string) => {
    // Always through the form: a cabinet already signed in is taken to the step
    // it is at (the form does that), not past it to the payment.
    setRequested({ slug, n: Date.now() })
    scrollInRoot(page.current, 'inscription')
  }, [])

  const ordered = PLAN_ORDER.map((slug) =>
    plans.find((plan) => plan.slug === slug),
  ).filter((plan): plan is Product => Boolean(plan))

  return (
    <div ref={page} className='pb-20'>
      <section className='relative isolate overflow-hidden bg-qanoune-banner text-primary-foreground'>
        <div className='adhesion-registration mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:py-16'>
          <div className='adhesion-welcome text-center lg:text-left'>
            <p className='text-xl font-semibold leading-snug text-yellow'>
              Bienvenue !
            </p>
            {/* h1-title is left-aligned by itself: centred here below the desktop layout. */}
            <h1 className='h1-title mt-4 max-lg:mx-auto max-lg:text-center'>
              Trois plans d&apos;adhésion pour les professionnels du droit et du
              chiffre
            </h1>
            <p className='mt-5 text-sm text-primary-foreground/85'>
              L&apos;inscription est strictement réservée à cette catégorie.
            </p>
            <ul className='mt-6 flex flex-wrap justify-center gap-2 lg:justify-start'>
              {PROFESSIONS_LIST.map((profession) => (
                <li
                  key={profession}
                  className='text-xs text-primary-foreground/85'
                >
                  {profession}
                </li>
              ))}
            </ul>
            <a
              href='#plans'
              aria-label="Voir les plans d'adhésion"
              onClick={(event) => {
                event.preventDefault()
                scrollInRoot(page.current, 'plans')
              }}
              className={cx(
                buttonClass({
                  variant: 'none',
                  size: 'none',
                  className:
                    'mt-8 size-20 rounded-full bg-yellow text-primary-deep hover:bg-gold',
                }),
              )}
            >
              <LuArrowDown className='size-8' />
            </a>
          </div>
          <div id='inscription' className='min-w-0 scroll-mt-24'>
            <OnboardingForm
              plans={plans}
              countries={countries}
              cities={cities}
              professions={professions}
              skills={skills}
              planInitial={planInitial}
              requestedPlan={requested}
            />
          </div>
        </div>
      </section>

      <section
        id='plans'
        className='mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-6'
      >
        <div className='grid items-stretch gap-x-7 gap-y-6 md:grid-cols-3 md:gap-y-0'>
          {ordered.map((plan) => {
            const content = PLAN_CONTENT[plan.slug]
            if (!content) return null
            const price = professionalCardPrice(plan)
            const open = expanded.includes(plan.slug)
            return (
              <div
                key={plan.slug}
                id={`plan-${plan.slug}`}
                className='relative flex min-w-0 scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card md:row-span-6 md:grid md:grid-rows-subgrid'
              >
                <div className='h-32 rounded-b-[50%_24%] bg-primary px-3 pb-10 pt-6 lg:h-36 lg:pt-8 text-center text-primary-foreground'>
                  <p className='text-xs font-bold uppercase lg:text-sm tracking-[0.18em] text-gold'>
                    {content.niveau}
                  </p>
                  <h2 className='plan-title !text-2xl lg:!text-3xl'>
                    {content.nom}
                  </h2>
                </div>
                <div className='relative -mt-12 flex justify-center lg:-mt-14'>
                  <span className='flex size-24 flex-col lg:size-[120px] items-center justify-center gap-0.5 rounded-full bg-magenta px-2 text-center leading-tight text-magenta-foreground'>
                    <span className='text-sm font-bold lg:text-lg'>
                      {price.main}
                    </span>
                    {price.sub && (
                      <span className='text-xs font-medium lg:text-sm'>
                        {price.sub}
                      </span>
                    )}
                    {price.period && (
                      <span className='text-xs lg:text-sm'>{price.period}</span>
                    )}
                  </span>
                </div>

                <div className='flex flex-1 flex-col px-4 pb-6 pt-6 md:row-span-4 md:grid md:grid-rows-subgrid lg:px-6'>
                  <div className='text-center'>
                    <p className='text-base leading-relaxed text-primary-deep lg:text-xl'>
                      {content.accroche}
                    </p>
                    {plan.slug === 'plan-marhaba' && (
                      <p className='mx-auto mt-3 w-fit rounded-full bg-muted px-3 py-1 text-xs text-primary-deep'>
                        <strong>0 €</strong> · sans engagement
                      </p>
                    )}
                    {price.detail && (
                      <p className='mx-auto mt-3 w-fit max-w-full rounded-2xl bg-muted px-3 py-1 text-xs text-primary-deep'>
                        {price.detail}
                      </p>
                    )}
                    {price.period && (
                      <p className='mx-auto mt-4 w-fit rounded-full bg-muted px-4 py-1 text-sm font-semibold text-primary-deep'>
                        Engagement annuel
                      </p>
                    )}
                    {content.intro && (
                      <p className='mt-4 text-base font-medium leading-relaxed text-primary-deep lg:text-xl'>
                        {content.intro}
                      </p>
                    )}
                  </div>
                  <ul className='mt-5 space-y-3 text-sm leading-relaxed lg:text-base text-foreground'>
                    {content.avantages.slice(0, 4).map((line) => (
                      <li key={line} className='flex gap-2'>
                        <LuCheck className='mt-0.5 size-3.5 shrink-0 rounded-full bg-primary p-0.5 text-primary-foreground' />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <div
                    id={`details-${plan.slug}`}
                    hidden={!open}
                    className='mt-4 border-t border-border pt-4 text-xs leading-relaxed md:row-start-3'
                  >
                    {content.avantages.length > 4 && (
                      <ul className='space-y-2.5'>
                        {content.avantages.slice(4).map((line) => (
                          <li key={line} className='flex gap-2'>
                            <LuCheck className='mt-0.5 size-3.5 shrink-0 text-primary' />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className='mt-4 flex items-center gap-2 font-semibold text-primary-deep'>
                      <LuUsers className='size-3.5' /> Pour qui ?
                    </p>
                    <ul className='mt-2 space-y-1 text-muted-foreground'>
                      {content.cible.map((line) => (
                        <li key={line}>• {line}</li>
                      ))}
                    </ul>
                    {content.prixDetail && (
                      <p className='mt-4 text-muted-foreground'>
                        {content.prixDetail}
                      </p>
                    )}
                    {content.conditions && (
                      <div className='mt-4 border-t border-border pt-4'>
                        <p className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-deep'>
                          <LuShieldCheck className='size-3.5' /> Conditions
                          d&apos;accès
                        </p>
                        <ul className='mt-2 space-y-1 text-xs text-primary-deep/85'>
                          {content.conditions.map((line) => (
                            <li key={line}>• {line}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {content.note && (
                      <p className='mt-4 text-xs text-magenta'>
                        {content.note}
                      </p>
                    )}
                  </div>
                  <div className='mt-auto pt-4 md:row-start-4'>
                    <Button
                      variant='ghost'
                      className='mb-3 h-12 w-full whitespace-normal py-2 text-xs text-primary lg:h-10'
                      aria-expanded={open}
                      aria-controls={`details-${plan.slug}`}
                      onClick={() => toggle(plan.slug)}
                    >
                      {open ? 'Réduire les détails' : 'Voir tous les détails'}
                      <LuChevronDown className={open ? 'rotate-180' : ''} />
                    </Button>
                    <Button
                      size='lg'
                      className='h-14 w-full whitespace-normal rounded-full px-3 py-2 text-xs lg:h-10'
                      onClick={() => choose(plan.slug)}
                    >
                      {content.cta} <LuArrowRight className='size-4' />
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <ReassuranceRelations className='mt-10' />

        <NoteBubble className='mt-12'>
          Savez-vous que votre adhésion à notre plateforme et les outils
          LegalTech partenaires sont des charges déductibles pour votre cabinet
          ? <span className='underline underline-offset-4'>Profitez-en !</span>
        </NoteBubble>
      </section>

      <ProDemo onStart={() => scrollInRoot(page.current, 'inscription')} />

      <Partners partners={partners} />
    </div>
  )
}

/** The plans page of the design, with its sign-up form: the page rendered in the style root. */
const AdhesionPage = (props: Props) => (
  <LvRoot siteBackground>
    <AdhesionBody {...props} />
  </LvRoot>
)

export default AdhesionPage
