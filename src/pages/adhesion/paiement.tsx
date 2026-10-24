import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { LuArrowLeft, LuArrowRight, LuCheck, LuLock } from 'react-icons/lu'

import {
  BillingPeriod,
  ACCESS_PLUS_PRICES,
  ACCESS_PLUS_SLUG,
  accessPlusQuote,
  groupThousands,
  parsePeriod,
} from '@/api/planPricing'
import { PLAN_CONTENT } from '@/components/Adhesion/plans'
import Layout from '@/Layouts/Layout'

type Props = { slug: string; periodicite: BillingPeriod }

const FREE_SLUG = 'plan-marhaba'

const money = (amount: number): string => groupThousands(amount)

/**
 * The payment summary of a professional plan, before the account details.
 *
 * From the design's checkout page: the plan, the rhythm (Access Plus only), what
 * is charged and when, the terms to accept, and a recap that follows the choice.
 * Continuing leads to the sign-up with the plan and rhythm already chosen; the
 * account is created there and the payer is sent on to the gateway — Mollie in
 * euros, or the hosted SATIM checkout in dinars for a professional in Algeria.
 * Nothing is charged on this page.
 */
const Page = ({ slug, periodicite }: Props) => {
  const router = useRouter()
  const [accepted, setAccepted] = useState(false)

  const free = slug === FREE_SLUG
  const content = PLAN_CONTENT[slug]
  const monthly = periodicite === 'mensuel'
  const quote = accessPlusQuote(periodicite)

  const choose = (period: BillingPeriod) => {
    setAccepted(false)
    router.replace(
      {
        pathname: '/adhesion/paiement',
        query: { plan: slug, periodicite: period },
      },
      undefined,
      { shallow: true },
    )
  }

  const next = free
    ? `/signup?plan=${slug}`
    : `/signup?plan=${slug}&periodicite=${periodicite}`

  return (
    <>
      <Head>
        <title>{`Votre plan ${content.nom} | Qanoune`}</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='pl_pay'>
        <section className='pl_hero is_compact'>
          <div className='pl_hero_inner is_left'>
            <p className='pl_hero_lead'>Adhésion professionnelle</p>
            <h1>Votre plan {content.nom}</h1>
            <p className='pl_hero_lead'>
              {free
                ? 'Trois mois offerts, sans paiement aujourd’hui.'
                : 'Choisissez votre rythme de paiement.'}
            </p>
          </div>
        </section>

        <div className='pl_pay_grid'>
          <div className='pl_pay_main'>
            {!free && (
              <>
                <h2>Fréquence de paiement</h2>
                <div
                  className='pl_pay_periods'
                  role='group'
                  aria-label='Fréquence de paiement'
                >
                  {(['annuel', 'mensuel'] as const).map((period) => {
                    const option = accessPlusQuote(period)
                    return (
                      <button
                        key={period}
                        type='button'
                        aria-pressed={periodicite === period}
                        className={`pl_pay_period${
                          periodicite === period ? ' is_on' : ''
                        }`}
                        onClick={() => choose(period)}
                      >
                        <span className='pl_pay_period_name'>
                          {period === 'annuel' ? 'Annuel' : 'Mensuel'}
                          {periodicite === period && <LuCheck />}
                        </span>
                        <span className='pl_pay_period_price'>
                          {money(option.euros)} €<small> / {option.unit}</small>
                        </span>
                        <span className='pl_pay_period_dzd'>
                          {option.dzdIsExact ? '' : '≈ '}
                          {money(option.dzd)} DZD / {option.unit}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className='pl_pay_hint'>
                  À ces tarifs, le mensuel représente{' '}
                  {money(ACCESS_PLUS_PRICES.mensuel.eur * 12)} € (
                  {money(ACCESS_PLUS_PRICES.mensuel.dzd * 12)} DZD) sur 12 mois,
                  contre {money(ACCESS_PLUS_PRICES.annuel.eur)} € (
                  {money(ACCESS_PLUS_PRICES.annuel.dzd)} DZD) en annuel.
                </p>
              </>
            )}

            <h2>{free ? 'Conditions de l’offre' : 'Conditions de paiement'}</h2>
            <ul className='pl_pay_terms'>
              {free ? (
                <>
                  <li>
                    Accès offert pendant trois mois. Aucun montant débité
                    aujourd’hui.
                  </li>
                  <li>
                    Aucun passage automatique à une offre payante sans votre
                    accord.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    {monthly
                      ? `${ACCESS_PLUS_PRICES.mensuel.eur} € prélevés automatiquement chaque mois, à la date anniversaire de la souscription.`
                      : `${money(ACCESS_PLUS_PRICES.annuel.eur)} € (${money(
                          ACCESS_PLUS_PRICES.annuel.dzd,
                        )} DZD) réglés en une fois pour 12 mois d’accès.`}
                  </li>
                  <li>
                    {monthly
                      ? 'Le paiement mensuel repose sur une autorisation de prélèvement auprès du prestataire de paiement.'
                      : 'Pas de renouvellement annuel automatique dans cette offre : nous vous prévenons avant l’échéance.'}
                  </li>
                  <li>
                    Professionnels basés en Algérie : l’année se règle en une
                    fois, en dinars ({money(ACCESS_PLUS_PRICES.annuel.dzd)}{' '}
                    DZD), sur la page de paiement SATIM — il n’y a pas de
                    prélèvement mensuel en dinars.
                  </li>
                  <li>
                    Les modalités de résiliation et de rétractation figurent
                    dans les conditions générales de vente.
                  </li>
                  <li className='has_icon'>
                    <LuLock aria-hidden='true' />
                    Paiement sécurisé en euros via Mollie ; aucune donnée
                    bancaire n’est saisie sur Qanoune.
                  </li>
                </>
              )}
            </ul>

            <label className='pl_pay_accept'>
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
                et les conditions{' '}
                {monthly && !free ? 'de prélèvement mensuel' : 'de cette offre'}
                .
              </span>
            </label>

            <div className='pl_pay_actions'>
              <Link href='/adhesion#plans'>
                <a className='qa_btn is_ghost'>
                  <LuArrowLeft /> Retour aux plans
                </a>
              </Link>
              {accepted ? (
                <Link href={next}>
                  <a className='qa_btn is_primary'>
                    {free
                      ? 'Continuer sans paiement'
                      : `Continuer vers le paiement · ${money(quote.euros)} €`}{' '}
                    <LuArrowRight />
                  </a>
                </Link>
              ) : (
                <button type='button' className='qa_btn is_primary' disabled>
                  {free
                    ? 'Continuer sans paiement'
                    : `Continuer vers le paiement · ${money(quote.euros)} €`}{' '}
                  <LuArrowRight />
                </button>
              )}
            </div>
          </div>

          <aside className='pl_pay_recap'>
            <h2>Récapitulatif</h2>
            <dl>
              <div>
                <dt>Plan</dt>
                <dd>{content.nom}</dd>
              </div>
              <div>
                <dt>Formule</dt>
                <dd>
                  {free ? '3 mois offerts' : monthly ? 'Mensuelle' : 'Annuelle'}
                </dd>
              </div>
              {!free && (
                <div>
                  <dt>Paiement</dt>
                  <dd>{monthly ? 'Prélèvement automatique' : 'En une fois'}</dd>
                </div>
              )}
            </dl>
            <hr />
            <p className='pl_pay_recap_label'>
              {monthly && !free ? 'Montant par mois' : 'Total aujourd’hui'}
            </p>
            <p className='pl_pay_recap_total'>
              {free ? '0 €' : `${money(quote.euros)} €`}
            </p>
            {!free && (
              <p className='pl_pay_recap_dzd'>
                {quote.dzdIsExact ? '' : '≈ '}
                {money(quote.dzd)} DZD{monthly ? ' / mois' : ''}
              </p>
            )}
            {!free && (
              <p className='pl_pay_recap_note'>
                {monthly
                  ? `Puis le même montant chaque mois. Sur 12 mois : ${money(
                      ACCESS_PLUS_PRICES.mensuel.eur * 12,
                    )} € (${money(ACCESS_PLUS_PRICES.mensuel.dzd * 12)} DZD).`
                  : '12 mois d’accès à partir de la souscription.'}
              </p>
            )}
          </aside>
        </div>
      </div>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export const getServerSideProps: GetServerSideProps<Props> = async ({
  query,
}) => {
  const slug = typeof query.plan === 'string' ? query.plan : ''
  // Only the two plans with a payment summary; anything else is the plans page.
  if (slug !== FREE_SLUG && slug !== ACCESS_PLUS_SLUG) {
    return { redirect: { destination: '/adhesion#plans', permanent: false } }
  }
  return { props: { slug, periodicite: parsePeriod(query.periodicite) } }
}

export default Page
