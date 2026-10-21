import Head from 'next/head'
import Link from 'next/link'
import { GetServerSideProps } from 'next/types'
import React, { useEffect, useState } from 'react'
import { FaSpinner, FaVideo } from 'react-icons/fa'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import {
  PRACTICE_ZONE,
  formatDateTime,
  formatDuration,
  formatPrice,
} from '@/components/Booking/format'
import HoldCountdown from '@/components/Booking/HoldCountdown'
import Breadcrumb from '@/components/Section/Breadcrumb'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

const LABELS: Record<string, { text: string; className: string }> = {
  confirmed: { text: 'Confirmé', className: 'badge-success' },
  pending_payment: { text: 'Paiement en attente', className: 'badge-warning' },
  awaiting_slot: { text: 'Créneau à choisir', className: 'badge-warning' },
  cancelled: { text: 'Annulé', className: 'badge-secondary' },
  expired: { text: 'Expiré', className: 'badge-secondary' },
  payment_failed: { text: 'Paiement échoué', className: 'badge-danger' },
  completed: { text: 'Terminé', className: 'badge-light' },
}

const isUpcoming = (a: Appointment): boolean =>
  (!a.endAt || new Date(a.endAt).getTime() > Date.now()) &&
  a.status !== 'cancelled' &&
  a.status !== 'expired' &&
  a.status !== 'payment_failed'

const Card = ({
  appointment,
  onCancel,
  cancelling,
}: {
  appointment: Appointment
  onCancel?: (a: Appointment) => void
  cancelling: boolean
}) => {
  const label = LABELS[appointment.status] ?? {
    text: appointment.status,
    className: 'badge-light',
  }
  const pro = appointment.professionalAccount

  return (
    <div className='border rounded p-4 mb-3'>
      <div className='d-flex justify-content-between align-items-start flex-wrap'>
        <div>
          <h6 className='f_p f_600 f_size_16 t_color3 text-capitalize mb-1'>
            {appointment.startAt
              ? formatDateTime(appointment.startAt)
              : 'Créneau à choisir'}
          </h6>
          <p className='f_p f_400 mb-1'>
            {appointment.consultationType?.name ?? 'Consultation'}
            {appointment.consultationType &&
              ` — ${formatDuration(
                appointment.consultationType.durationMinutes,
              )}`}
            {pro && ` — avec ${pro.firstName ?? ''} ${pro.lastName ?? ''}`}
          </p>
          <small className='text-muted'>
            Heure d&apos;Alger ({PRACTICE_ZONE}) ·{' '}
            {formatPrice(appointment.priceAmount, appointment.currency)}
          </small>
        </div>
        <span className={`badge ${label.className}`}>{label.text}</span>
      </div>

      {appointment.status === 'pending_payment' &&
        appointment.holdExpiresAt && (
          <p className='mt-3 mb-0'>
            <HoldCountdown expiresAt={appointment.holdExpiresAt} />
          </p>
        )}

      {appointment.meetLink && appointment.status === 'confirmed' && (
        <p className='mt-3 mb-0'>
          <FaVideo /> &nbsp;
          <a href={appointment.meetLink} target='_blank' rel='noreferrer'>
            Rejoindre la visioconférence
          </a>
        </p>
      )}

      {onCancel && (
        <button
          type='button'
          className='btn btn-sm btn-outline-danger mt-3'
          onClick={() => onCancel(appointment)}
          disabled={cancelling}
        >
          {cancelling ? 'Annulation…' : 'Annuler'}
        </button>
      )}
    </div>
  )
}

/**
 * The visitor's own bookings, past and future.
 *
 * Possible only because booking requires an account — which is the trade the
 * decision on #100 made, and this page is the other half of it.
 */
const Page = () => {
  const { session, loading: sessionLoading } = useSession()
  const [appointments, setAppointments] = useState<Appointment[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const load = () => {
    BookingAPI.mine()
      .then(setAppointments)
      .catch((e: BookingError) => {
        setError(e.message)
        setAppointments([])
      })
  }

  useEffect(() => {
    if (session) load()
  }, [session])

  const cancel = async (appointment: Appointment) => {
    setCancellingId(appointment.id)
    setError(null)
    try {
      await BookingAPI.cancel(appointment.id)
      load()
    } catch (e) {
      setError((e as BookingError).message)
    }
    setCancellingId(null)
  }

  const upcoming = (appointments ?? []).filter(isUpcoming)
  const past = (appointments ?? []).filter((a) => !isUpcoming(a))

  return (
    <>
      <Head>
        <title>Mes rendez-vous</title>
      </Head>
      <Breadcrumb breadcrumbClass='breadcrumb_area' title='Mes rendez-vous' />

      <section className='sign_in_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-8 m-auto'>
              {sessionLoading && (
                <p className='text-center'>
                  <FaSpinner /> …
                </p>
              )}

              {!sessionLoading && !session && (
                <div className='job_info account_info'>
                  <div className='sec_title'>
                    <p className='f_p f_400'>
                      Connectez-vous pour voir vos rendez-vous.
                    </p>
                    <Link href={signInHref('/mes-rendez-vous')}>
                      <a className='btn_three'>Se connecter</a>
                    </Link>
                  </div>
                </div>
              )}

              {session && (
                <div className='job_info account_info'>
                  <div className='sec_title'>
                    {error && (
                      <div className='alert alert-warning'>{error}</div>
                    )}

                    {appointments === null && (
                      <p>
                        <FaSpinner /> Chargement…
                      </p>
                    )}

                    {appointments !== null && appointments.length === 0 && (
                      <>
                        <p className='f_p f_400'>
                          Vous n&apos;avez aucun rendez-vous.
                        </p>
                        <Link href='/annuaire'>
                          <a className='btn_three'>Trouver un professionnel</a>
                        </Link>
                      </>
                    )}

                    {upcoming.length > 0 && (
                      <>
                        <h5 className='f_p f_600 f_size_18 t_color3 mb-3'>
                          À venir
                        </h5>
                        {upcoming.map((a) => (
                          <Card
                            key={a.id}
                            appointment={a}
                            cancelling={cancellingId === a.id}
                            onCancel={
                              a.status === 'confirmed' ? cancel : undefined
                            }
                          />
                        ))}
                      </>
                    )}

                    {past.length > 0 && (
                      <>
                        <h5 className='f_p f_600 f_size_18 t_color3 mb-3 mt-5'>
                          Passés
                        </h5>
                        {past.map((a) => (
                          <Card key={a.id} appointment={a} cancelling={false} />
                        ))}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

/**
 * Rendered per request, never exported as a static asset.
 *
 * This page shows one person's own appointments. Without this Next
 * auto-exports it, and a page listing somebody's bookings has no business
 * being a cacheable static file.
 */
export const getServerSideProps: GetServerSideProps = async () => ({
  props: {},
})

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
