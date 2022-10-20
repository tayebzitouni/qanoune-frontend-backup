/* eslint-disable no-restricted-globals */
import CookieConsent from 'react-cookie-consent'
import { Helmet } from 'react-helmet-async'
import { Route, Routes } from 'react-router-dom'

import NotFound from './Pages/404'
import DirectoryView from './Pages/AccountPage'
import Forgot from './Pages/Auth/Forgot'
import Login from './Pages/Auth/Login'
import Logout from './Pages/Auth/Logout'
import ResetPassword from './Pages/Auth/ResetPassword'
import SignUp from './Pages/Auth/SignUp'
import Blog from './Pages/Blog/Blog'
import BlogView from './Pages/Blog/BlogView'
import DirectoryPage from './Pages/DirectoryPage'
import DisabledModal from './Pages/DisabledModal'
import Faq from './Pages/FAQ/Faq'
import Home from './Pages/Home'
import Plans from './Pages/Plans/Plans'
import Service from './Pages/Service/Service'
import ServiceOffer from './Pages/ServiceOffer/ServiceOffer'
import Conditions from './Pages/Terms/Conditions'
import Terms from './Pages/Terms/Terms'
import Webinar from './Pages/Webinar'
// import PromoWidget from './widgets/PromoWidget'

const App = () => {
  return (
    <>
      <Helmet>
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
      </Helmet>
      <Routes>
        <Route exact={true} path='/' element={<Home />} />
        <Route path='/annuaire' element={<DirectoryPage />} />
        <Route path='/guides/:id' element={<BlogView />} />
        <Route path='/guides' element={<Blog />} />
        <Route path='/blog/:id' element={<BlogView />} />
        <Route path='/blog' element={<Blog />} />
        <Route path='/offre-de-service' element={<ServiceOffer />} />
        <Route path='/webinar' element={<Webinar />} />

        <Route path='/plans' element={<Plans />} />
        <Route path='/faq' element={<Faq />} />
        <Route path='/Account/:id' element={<DirectoryView />} />
        <Route path='/logout' element={<Logout />} />
        <Route path='/login' element={<Login />} />
        <Route path='/signup' element={<SignUp />} />
        <Route path='/forgot' element={<Forgot />} />
        <Route path='/reset-password/:resetToken' element={<ResetPassword />} />

        <Route path='/termes' element={<Terms />} />
        <Route path='/conditions' element={<Conditions />} />
        <Route path='/service' element={<Service />} />
        <Route path='/DisabledModal' element={<DisabledModal />} />

        <Route path='*' element={<NotFound />} />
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
