import Head from 'next/head'
import React from 'react'

import OrientationQuestionnaire from '@/components/Orientation/OrientationQuestionnaire'
import { DEFAULT_ORIENTATION_QUESTIONS } from '@/components/Orientation/questionnaire'
import Layout from '@/Layouts/Layout'

/**
 * The E-Orientation is not on sale yet. The conversation stays on the page,
 * faded and closed, until the service is opened.
 */
const OrientationPage = () => (
  <>
    <Head>
      <title>E-Orientation | Qanoune</title>
      <meta
        name='description'
        content='L’E-Orientation Qanoune sera bientôt disponible.'
      />
    </Head>

    <main className='orientation_page'>
      <header className='orientation_hero'>
        <div className='orientation_shell'>
          <p className='orientation_eyebrow'>E-Orientation Qanoune</p>
          <h1>
            Trouvez le <span>professionnel adapté</span>
          </h1>
          <p>Ce service sera bientôt disponible.</p>
        </div>
      </header>

      <div className='orientation_shell orientation_form_wrap'>
        <OrientationQuestionnaire
          questions={DEFAULT_ORIENTATION_QUESTIONS}
          closed
        />
      </div>
    </main>
  </>
)

OrientationPage.getLayout = (page) => (
  <Layout mClass='menu_four' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default OrientationPage
