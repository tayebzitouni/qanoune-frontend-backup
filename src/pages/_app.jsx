import { useRouter } from 'next/router'
import { useEffect } from 'react'
import React from 'react'
import { CookiesProvider } from 'react-cookie'
import CookieConsent from 'react-cookie-consent'
import ReactGA from 'react-ga'

import { SessionProvider } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'react-phone-input-2/lib/high-res.css'

import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import '../assets/animate.css'
import '../assets/elagent/style.css'
import '../assets/font-awesome/css/all.css'
import '../assets/booking.css'
import '../assets/qanoune-ui.css'
import '../assets/accueil.css'
import '../assets/lawasis.css'
import '../assets/presentation.css'
import '../assets/chatbot.css'
import '../assets/reservation.css'
import '../assets/orientation.css'
import '../assets/contractek.css'
import '../assets/onboarding.css'
import '../assets/eservices.css'
import '../assets/annuaire.css'
import '../assets/message.css'
import '../assets/espacepro.css'
import '../assets/clientspace.css'
import '../assets/bookingconfirmation.css'
import '../assets/comments.css'
import '../assets/main.css'
import '../assets/responsive.css'
import '../assets/simple-line-icon/simple-line-icons.css'
import '../assets/themify-icon/themify-icons.css'

const defaultLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
    >
      {page}
    </Layout>
  )
}

const MyApp = ({ Component, ...props }) => {
  // Use the layout defined at the page level, if available
  const getLayout = Component.getLayout || defaultLayout
  // The back-office is not the public site: no cookie banner over its tables.
  const inAdmin = useRouter().pathname.startsWith('/admin')
  useEffect(() => {
    if (
      process.env.NEXT_PUBLIC_GA_KEY &&
      process.env.NODE_ENV === 'production'
    ) {
      ReactGA.initialize(process.env.NEXT_PUBLIC_GA_KEY)
      ReactGA.pageview(window.location.pathname + window.location.search)
    }
  })

  return (
    <CookiesProvider>
      <SessionProvider>
        {getLayout(<Component {...props.pageProps} />)}
      </SessionProvider>
      {!inAdmin && (
        <CookieConsent
          location='bottom'
          buttonText="J'accepte"
          cookieName='qanouneAcceptCookie'
          className='cookies_banner'
          style={{ background: '#fff', color: '#333' }}
          expires={150}
        >
          Ce site utilise des cookies pour améliorer l&apos;expérience
          utilisateur.&nbsp;
        </CookieConsent>
      )}
    </CookiesProvider>
  )
}

export default MyApp
