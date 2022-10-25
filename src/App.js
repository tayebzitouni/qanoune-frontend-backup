/* eslint-disable no-restricted-globals */
import CookieConsent from 'react-cookie-consent'
import Head from 'next/head'
import { Route, Routes } from 'react-router-dom'

import NotFound from './Layouts/404'
import DirectoryView from './Layouts/AccountPage'
import Forgot from './Layouts/Auth/Forgot'
import Login from './Layouts/Auth/Login'
import Logout from './Layouts/Auth/Logout'
import ResetPassword from './Layouts/Auth/ResetPassword'
import SignUp from './Layouts/Auth/SignUp'
import Blog from './Layouts/Blog/Blog'
import BlogView from './Layouts/Blog/BlogView'
import DirectoryPage from './Layouts/DirectoryPage'
import DisabledModal from './Layouts/DisabledModal'
import Faq from './Layouts/FAQ/Faq'
import Home from './Layouts/Home'
import Plans from './Layouts/Plans/Plans'
import Service from './Layouts/Service/Service'
import ServiceOffer from './Layouts/ServiceOffer/ServiceOffer'
import Conditions from './Layouts/Terms/Conditions'
import Terms from './Layouts/Terms/Terms'
import Webinar from './Layouts/Webinar'
// import PromoWidget from './widgets/PromoWidget'

const App = () => {
  return (
    <>
      <Head>
        <meta property='og:locale' content='fr_FR' />
        <meta property='og:type' content='website' />
        <meta property='twitter:url' content={window.location.href} />
        <meta property='og:url' content={window.location.href} />
        <title>Qanoune.com</title>
        <meta property='og:title' content='Qanoune.com' />
        <meta property='twitter:title' content='Qanoune.com' />

        <meta
          property='og:description'
          content='Une Legaltech de mise en relation avec les professionnels du droit et du chiffre de la zone Europe-Maghreb. Jamais la recherche d’avocat, d’huissier, notaire, expert-comptable, n’a été plus facile. Consultez des experts dans leurs domaines.'
        />
        <meta
          property='twitter:description'
          content='Une Legaltech de mise en relation avec les professionnels du droit et du chiffre de la zone Europe-Maghreb. Jamais la recherche d’avocat, d’huissier, notaire, expert-comptable, n’a été plus facile. Consultez des experts dans leurs domaines.'
        />
        <meta
          property='twitter:image'
          content={`${location.protocol}://${location.hostname}/img/logo_preview_h3eywm.png`}
        />
        <meta
          property='og:image'
          content={`${location.protocol}://${location.hostname}/img/logo_preview_h3eywm.png`}
        />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <Routes>
        <Route path='/logout' element={<Logout />} />
        <Route path='/login' element={<Login />} />
        <Route path='/signup' element={<SignUp />} />
        <Route path='/forgot' element={<Forgot />} />
        <Route path='/reset-password/:resetToken' element={<ResetPassword />} />

        <Route path='/DisabledModal' element={<DisabledModal />} />
      </Routes>
      <CookieConsent
        location='bottom'
        buttonText="J'accepte"
        cookieName='qanouneAcceptCookie'
        className='cookies_banner'
        style={{ background: '#fff', color: '#333' }}
        expires={150}
      >
        Ce site utilise des cookies pour améliorer l'expérience
        utilisateur.&nbsp;
      </CookieConsent>
    </>
  )
}

export default App
