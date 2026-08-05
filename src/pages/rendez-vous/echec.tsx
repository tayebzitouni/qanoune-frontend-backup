import Head from 'next/head'
import Link from 'next/link'
import React from 'react'
import { FaExclamationTriangle } from 'react-icons/fa'

import Breadcrumb from '@/components/Section/Breadcrumb'
import Layout from '@/Layouts/Layout'

/**
 * Where SATIM sends a payer whose payment did not go through.
 *
 * A dead end here is the failure mode the issue names, so every path out is
 * offered: try again, look at existing bookings, or ask a human.
 */
const Page = () => (
  <>
    <Head>
      <title>Paiement non abouti</title>
    </Head>
    <Breadcrumb breadcrumbClass='breadcrumb_area' title='Paiement' />

    <section className='sign_in_area sec_pad'>
      <div className='container'>
        <div className='row'>
          <div className='col-lg-8 m-auto'>
            <div className='job_info account_info'>
              <div className='sec_title'>
                <h4 className='f_p f_600 f_size_24 t_color3'>
                  <FaExclamationTriangle /> &nbsp; Paiement non abouti
                </h4>

                <p className='f_p f_400'>
                  Le paiement a été refusé ou interrompu, et votre rendez-vous
                  n&apos;a pas été enregistré. Le créneau retourne à la
                  disposition d&apos;autres clients au bout de quinze minutes.
                </p>

                <p className='f_p f_400'>
                  Aucun montant ne devrait avoir été débité. Si votre relevé dit
                  le contraire, écrivez-nous à{' '}
                  <a href='mailto:contact@qanoune.com'>contact@qanoune.com</a>{' '}
                  en précisant la date et l&apos;heure de la tentative.
                </p>

                <div className='mt-4'>
                  <Link href='/annuaire'>
                    <a className='btn_three'>Reprendre la réservation</a>
                  </Link>
                  <Link href='/mes-rendez-vous'>
                    <a className='ml-3'>Voir mes rendez-vous</a>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
)

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
