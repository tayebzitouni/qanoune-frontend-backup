import { useRouter } from 'next/router'
import { useEffect } from 'react'
import React from 'react'
import { CookiesProvider } from 'react-cookie'
import ReactGA from 'react-ga'

import { CatalogueProvider } from '@/components/Catalogue/CatalogueProvider'
import CookieConsentDialog from '@/components/Cookies/CookieConsentDialog'
import LegalNoticeBar from '@/components/Legal/LegalNoticeBar'
import { SessionProvider } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'
import { COOKIE_CHANGED_EVENT, loadCookiePrefs } from '@/lib/cookies'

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
import '../assets/cookies.css'
import '../assets/legal.css'
import '../assets/adhesion.css'
import '../assets/checkout.css'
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
  const router = useRouter()
  const inAdmin = router.pathname.startsWith('/admin')
  // The spaces show their own notice inside their content: a bar above them
  // would slide under the fixed sidebar.
  const inSpace =
    inAdmin ||
    router.pathname.startsWith('/mon-espace') ||
    router.pathname.startsWith('/espace-pro')

  // Audience measurement runs only with the visitor's consent: not before they
  // have chosen, not after they refuse, and it stops if they withdraw.
  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_GA_KEY ||
      process.env.NODE_ENV !== 'production'
    ) {
      return undefined
    }
    let started = false
    const track = () => {
      if (!loadCookiePrefs()?.audience) return
      if (!started) {
        ReactGA.initialize(process.env.NEXT_PUBLIC_GA_KEY)
        started = true
      }
      ReactGA.pageview(window.location.pathname + window.location.search)
    }
    const onConsent = () => {
      const allowed = !!loadCookiePrefs()?.audience
      // Google's documented switch: once off, the tag sends nothing, even
      // though its script cannot be unloaded from the page.
      window[`ga-disable-${process.env.NEXT_PUBLIC_GA_KEY}`] = !allowed
      if (allowed) track()
    }
    track()
    router.events.on('routeChangeComplete', track)
    window.addEventListener(COOKIE_CHANGED_EVENT, onConsent)
    return () => {
      router.events.off('routeChangeComplete', track)
      window.removeEventListener(COOKIE_CHANGED_EVENT, onConsent)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <CookiesProvider>
      <SessionProvider>
        <CatalogueProvider>
          {!inSpace && <LegalNoticeBar />}
          {getLayout(<Component {...props.pageProps} />)}
        </CatalogueProvider>
      </SessionProvider>
      {!inAdmin && <CookieConsentDialog />}
    </CookiesProvider>
  )
}

export default MyApp
