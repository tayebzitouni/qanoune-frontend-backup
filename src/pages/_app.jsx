import { useEffect } from 'react'
import { CookiesProvider } from 'react-cookie'
import ReactGA from 'react-ga'
import { Provider } from 'react-redux'
import { SSRProvider } from 'react-bootstrap'
import CookieConsent from 'react-cookie-consent'

import { wrapper } from '../store'
import Popper from '@popperjs/core'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'react-phone-input-2/lib/high-res.css'

import '../assets/themify-icon/themify-icons.css'
import '../assets/simple-line-icon/simple-line-icons.css'
import '../assets/font-awesome/css/all.css'
import '../assets/elagent/style.css'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import '../assets/animate.css'
import '../assets/main.css'
import '../assets/responsive.css'

const MyApp = ({ Component, ...rest }) => {
  // Use the layout defined at the page level, if available
  const getLayout = Component.getLayout || ((page) => page)
  useEffect(() => {
    if (
      process.env.NEXT_PUBLIC_GA_KEY &&
      process.env.NODE_ENV === 'production'
    ) {
      ReactGA.initialize(process.env.NEXT_PUBLIC_GA_KEY)
      ReactGA.pageview(window.location.pathname + window.location.search)
    }
  })
  const { store, props } = wrapper.useWrappedStore(rest)

  return (
    <SSRProvider>
      <CookiesProvider>
        <Provider store={store}>
          {getLayout(<Component {...props.pageProps} />)}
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
        </Provider>
      </CookiesProvider>
    </SSRProvider>
  )
}

export default MyApp
