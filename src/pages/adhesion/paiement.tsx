import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import React, { useState } from 'react'
import { LuArrowLeft, LuArrowRight, LuLock } from 'react-icons/lu'

import api from '@/api'
import AccountType from '@/api/enums/account.type.enum'
import { Product } from '@/api/models/product'
import { groupThousands, termWord } from '@/api/planPricing'
import { PLAN_CONTENT } from '@/components/Adhesion/plans'
import Layout from '@/Layouts/Layout'

type Props = { slug: string; plan: Product }

const FREE_SLUG = 'plan-marhaba'

const money = (amount: number): string => groupThousands(amount)

/**
 * The payment summary of a professional plan, before the account details.
 *
 * Everything on it is read from the plan: what it costs in euros and for how
 * long, what it costs in dinars and for how long, and whether the euro rail
 * renews itself. For Access Plus that is a monthly price renewed by Mollie, and
 * in Algeria a longer term paid once — SATIM leaves no mandate, so nothing can
 * be charged again and a reminder asks for the next term. Change the plan in the
 * admin and this page changes with it. Nothing is charged here: continuing leads
 * to the account details, then to the gateway.
 */
const Page = ({ slug, plan }: Props) => {
  const [accepted, setAccepted] = useState(false)

  const free = slug === FREE_SLUG
  const content = PLAN_CONTENT[slug]
  const euroTerm = termWord(plan.termDays || 365)
  const dzdTerm = termWord(plan.termDaysDzd || plan.termDays || 365)
  const renews = Boolean(plan.isRecurring)
  const next = `/signup?plan=${slug}`

  const label = free ? 'Continuer sans paiement' : 'Continuer vers le paiement'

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
                : 'Le tarif et le mode de paiement dépendent de votre pays.'}
            </p>
          </div>
        </section>

        <div className='pl_pay_grid'>
          <div className='pl_pay_main'>
            {!free && (
              <>
                <h2>Votre tarif</h2>
                <div className='pl_pay_periods'>
                  {plan.price > 0 && (
                    <div className='pl_pay_period is_on'>
                      <span className='pl_pay_period_name'>
                        Europe et reste du monde
                      </span>
                      <span className='pl_pay_period_price'>
                        {money(plan.price)} €<small> / {euroTerm}</small>
                      </span>
                      <span className='pl_pay_period_dzd'>
                        {renews
                          ? 'Prélevé automatiquement par Mollie'
                          : 'Réglé en une fois, avec rappel avant l’échéance'}
                      </span>
                    </div>
                  )}
                  {plan.priceDzd ? (
                    <div className='pl_pay_period is_on'>
                      <span className='pl_pay_period_name'>Algérie</span>
                      <span className='pl_pay_period_price'>
                        {money(plan.priceDzd)} DZD
                        <small> / {dzdTerm}</small>
                      </span>
                      <span className='pl_pay_period_dzd'>
                        Réglé en une fois sur la page SATIM, renouvellement
                        manuel avec rappels
                      </span>
                    </div>
                  ) : null}
                </div>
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
                  {plan.price > 0 && (
                    <li>
                      {renews
                        ? `${money(plan.price)} € prélevés automatiquement chaque ${euroTerm}, à la date anniversaire de la souscription, sur autorisation de prélèvement auprès du prestataire de paiement. Résiliable à tout moment.`
                        : `${money(plan.price)} € réglés en une fois pour ${euroTerm === 'an' ? '12 mois' : euroTerm} d’accès.`}
                    </li>
                  )}
                  {plan.priceDzd ? (
                    <li>
                      Professionnels basés en Algérie : {money(plan.priceDzd)}{' '}
                      DZD réglés en une fois pour {dzdTerm} d’accès, sur la page
                      de paiement SATIM. Il n’y a pas de prélèvement automatique
                      : nous vous prévenons par e-mail avant l’échéance pour
                      renouveler.
                    </li>
                  ) : null}
                  <li>
                    Les modalités de résiliation et de rétractation figurent
                    dans les conditions générales de vente.
                  </li>
                  <li className='has_icon'>
                    <LuLock aria-hidden='true' />
                    Paiement sécurisé ; aucune donnée bancaire n’est saisie sur
                    Qanoune.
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
                et les conditions de cette offre.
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
                    {label} <LuArrowRight />
                  </a>
                </Link>
              ) : (
                <button type='button' className='qa_btn is_primary' disabled>
                  {label} <LuArrowRight />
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
                  {free
                    ? '3 mois offerts'
                    : renews
                      ? 'Abonnement mensuel'
                      : `${euroTerm === 'an' ? 'Annuelle' : euroTerm}`}
                </dd>
              </div>
            </dl>
            <hr />
            <p className='pl_pay_recap_label'>Total aujourd’hui</p>
            <p className='pl_pay_recap_total'>
              {free ? '0 €' : `${money(plan.price)} €`}
            </p>
            {!free && plan.priceDzd ? (
              <p className='pl_pay_recap_dzd'>
                {money(plan.priceDzd)} DZD pour {dzdTerm} (Algérie)
              </p>
            ) : null}
            {!free && renews ? (
              <p className='pl_pay_recap_note'>
                Puis le même montant chaque {euroTerm}, jusqu’à résiliation.
              </p>
            ) : null}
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
  if (!PLAN_CONTENT[slug] || slug === 'plan-suits') {
    return { redirect: { destination: '/adhesion#plans', permanent: false } }
  }
  try {
    const result = await api.getProducts({ market: AccountType.PRO })
    const plan = result.items.find((item) => item.slug === slug)
    if (!plan) throw new Error('plan not found')
    return { props: { slug, plan: JSON.parse(JSON.stringify(plan)) } }
  } catch {
    return { redirect: { destination: '/adhesion#plans', permanent: false } }
  }
}

export default Page
