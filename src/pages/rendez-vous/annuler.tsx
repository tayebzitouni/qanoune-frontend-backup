import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { FaCheckCircle, FaExclamationTriangle, FaSpinner } from 'react-icons/fa'

import BookingAPI, { BookingError } from '@/api/booking.api'
import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'

/**
 * Cancel from the link handed over at booking.
 *
 * Nobody signed in, so the token in the URL is the whole of the
 * authorisation. Cancelling is deliberately behind a button rather than done
 * on page load: a link that cancels the moment it is opened would go off in
 * an email client's preview fetch.
 */
const Page = () => {
  const router = useRouter()
  const token = router.query.token as string | undefined

  const [state, setState] = useState<'idle' | 'working' | 'done'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [refundDue, setRefundDue] = useState(false)

  const cancel = async () => {
    if (!token) return
    setState('working')
    setError(null)
    try {
      const result = await BookingAPI.cancelByToken(token)
      setRefundDue(result.refundDue)
      setState('done')
    } catch (e) {
      setError((e as BookingError).message)
      setState('idle')
    }
  }

  return (
    <>
      <Head>
        <title>Annuler le rendez-vous</title>
      </Head>
      <Breadcrumb breadcrumbClass='breadcrumb_area' title='Annulation' />

      <section className='sign_in_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-8 m-auto'>
              <div className='job_info account_info'>
                <div className='sec_title'>
                  {!router.isReady && (
                    <p>
                      <FaSpinner /> …
                    </p>
                  )}

                  {router.isReady && !token && (
                    <>
                      <h4 className='f_p f_600 f_size_24 t_color3'>
                        <FaExclamationTriangle /> &nbsp; Lien incomplet
                      </h4>
                      <p className='f_p f_400'>
                        Ce lien ne contient pas de référence d&apos;annulation.
                        Utilisez celui reçu au moment de la réservation.
                      </p>
                    </>
                  )}

                  {router.isReady && token && state !== 'done' && (
                    <>
                      <h4 className='f_p f_600 f_size_24 t_color3'>
                        Annuler ce rendez-vous ?
                      </h4>
                      <p className='f_p f_400'>
                        Le créneau sera immédiatement remis à la disposition
                        d&apos;autres clients, et l&apos;invitation retirée de
                        votre agenda comme de celui du professionnel.
                      </p>

                      {error && (
                        <div className='alert alert-warning'>{error}</div>
                      )}

                      <button
                        type='button'
                        className='btn_three'
                        onClick={cancel}
                        disabled={state === 'working'}
                      >
                        {state === 'working' ? (
                          <>
                            <FaSpinner /> &nbsp; Annulation…
                          </>
                        ) : (
                          'Confirmer l’annulation'
                        )}
                      </button>
                      <Link href='/annuaire'>
                        <a className='ml-3'>Ne rien changer</a>
                      </Link>
                    </>
                  )}

                  {state === 'done' && (
                    <>
                      <h4 className='f_p f_600 f_size_24 t_color3'>
                        <FaCheckCircle /> &nbsp; Rendez-vous annulé
                      </h4>
                      <p className='f_p f_400'>
                        Le créneau est de nouveau disponible et
                        l&apos;invitation a été retirée.
                      </p>
                      {refundDue && (
                        <div className='alert alert-info'>
                          Un remboursement vous est dû. Il est traité
                          manuellement — écrivez-nous à contact@qanoune.com si
                          vous n&apos;avez pas de nouvelles sous quelques jours.
                        </div>
                      )}
                      <Link href='/annuaire'>
                        <a className='btn_three'>
                          Prendre un autre rendez-vous
                        </a>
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
