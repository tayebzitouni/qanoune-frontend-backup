import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaCheckCircle, FaExclamationTriangle, FaSpinner } from 'react-icons/fa'

import BookingAPI from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { formatDateTime, PRACTICE_ZONE } from '@/components/Booking/format'
import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'

type State =
  | { kind: 'checking' }
  | {
      kind: 'confirmed'
      appointment: Appointment | null
      meetLink: string | null
    }
  | { kind: 'failed'; message: string }
  | { kind: 'expired' }

/**
 * Where the payer lands, whether they paid or the consultation was free.
 *
 * SATIM sends them back with an `orderReference` and nothing else worth
 * trusting. The booking is settled by asking the gateway server-side; the
 * browser's word decides nothing here.
 */
const Page = () => {
  const router = useRouter()
  const [state, setState] = useState<State>({ kind: 'checking' })

  const cancellationToken = router.query.annulation as string | undefined
  const cancelHref = cancellationToken
    ? `${
        typeof window === 'undefined' ? '' : window.location.origin
      }/rendez-vous/annuler?token=${encodeURIComponent(cancellationToken)}`
    : ''

  useEffect(() => {
    if (!router.isReady) return

    const orderReference = router.query.orderReference as string | undefined
    const appointmentId = router.query.rdv as string | undefined

    // Free consultation: already confirmed by the time we got here, and there
    // is no account to read it back from. The widget passed what matters in
    // the URL, so nothing needs fetching.
    if (!orderReference && appointmentId) {
      setState({ kind: 'confirmed', appointment: null, meetLink: null })
      return
    }

    if (!orderReference) {
      setState({ kind: 'failed', message: 'Référence de paiement manquante.' })
      return
    }

    BookingAPI.settlePayment(orderReference)
      .then((result) => {
        if (result.status === 'confirmed') {
          setState({
            kind: 'confirmed',
            appointment: null,
            meetLink: result.meetLink,
          })
          return
        }

        // The hold ran out while the payer was on the gateway. Distinguished
        // from a refusal because the answer is different: pick another slot,
        // rather than try another card.
        if (result.status === 'expired') {
          setState({ kind: 'expired' })
          return
        }

        setState({
          kind: 'failed',
          message:
            'Le paiement n’a pas abouti. Aucun montant n’a été débité pour ce rendez-vous.',
        })
      })
      .catch((e) => setState({ kind: 'failed', message: e.message }))
  }, [router.isReady, router.query])

  return (
    <>
      <Head>
        <title>Votre rendez-vous</title>
      </Head>
      <Breadcrumb breadcrumbClass='breadcrumb_area' title='Rendez-vous' />

      <section className='sign_in_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-8 m-auto'>
              <div className='job_info account_info'>
                <div className='sec_title'>
                  {state.kind === 'checking' && (
                    <p className='text-center py-4'>
                      <FaSpinner /> &nbsp; Vérification du paiement…
                    </p>
                  )}

                  {state.kind === 'confirmed' && (
                    <>
                      <h4 className='f_p f_600 f_size_24 t_color3'>
                        <FaCheckCircle /> &nbsp; Rendez-vous confirmé
                      </h4>

                      {state.appointment && (
                        <p className='f_p f_400 text-capitalize'>
                          {formatDateTime(state.appointment.startAt)} — heure
                          d&apos;Alger ({PRACTICE_ZONE})
                        </p>
                      )}

                      {state.meetLink ? (
                        <div className='alert alert-success'>
                          <p className='mb-2'>
                            Votre lien de visioconférence :
                          </p>
                          <a
                            href={state.meetLink}
                            target='_blank'
                            rel='noreferrer'
                            className='f_p f_600'
                          >
                            {state.meetLink}
                          </a>
                        </div>
                      ) : (
                        <div className='alert alert-info'>
                          Le lien de visioconférence vous parviendra par email
                          d&apos;ici quelques instants.
                        </div>
                      )}

                      <p className='f_p f_400'>
                        L&apos;invitation part par email, à vous comme au
                        professionnel.
                      </p>

                      {cancellationToken && (
                        <div className='alert alert-light border'>
                          <p className='mb-1 f_p f_600'>
                            Conservez ce lien pour annuler
                          </p>
                          <p className='mb-2 f_p f_400'>
                            Aucun compte n&apos;est nécessaire, mais c&apos;est
                            le seul moyen d&apos;annuler vous-même.
                          </p>
                          <a href={cancelHref}>{cancelHref}</a>
                        </div>
                      )}
                    </>
                  )}

                  {state.kind === 'expired' && (
                    <>
                      <h4 className='f_p f_600 f_size_24 t_color3'>
                        <FaExclamationTriangle /> &nbsp; Créneau expiré
                      </h4>
                      <p className='f_p f_400'>
                        Un créneau n&apos;est retenu que quinze minutes. Le
                        vôtre a été libéré pendant le paiement et remis à la
                        disposition d&apos;autres clients.
                      </p>
                      <p className='f_p f_400'>
                        Si un montant a été débité, il vous sera remboursé.
                        Écrivez-nous à contact@qanoune.com en cas de doute.
                      </p>
                      <Link href='/annuaire'>
                        <a className='btn_three'>Choisir un autre créneau</a>
                      </Link>
                    </>
                  )}

                  {state.kind === 'failed' && (
                    <>
                      <h4 className='f_p f_600 f_size_24 t_color3'>
                        <FaExclamationTriangle /> &nbsp; Paiement non abouti
                      </h4>
                      <p className='f_p f_400'>{state.message}</p>
                      <Link href='/annuaire'>
                        <a className='btn_three'>Reprendre la réservation</a>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
