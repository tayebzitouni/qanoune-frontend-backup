/* eslint-disable no-restricted-globals */
import CookieConsent from 'react-cookie-consent'
import { Routes, Route } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

/*------ Pages-----*/
import Service from './Pages/Service/Service'
import DirectoryPage from './Pages/DirectoryPage'
import BlogView from './Pages/Blog/BlogView'
import ServiceOffer from './Pages/ServiceOffer/ServiceOffer'
import Home from './Pages/Home'
import Plans from './Pages/Plans/Plans'
import Faq from './Pages/FAQ/Faq'
import DirectoryView from './Pages/AccountPage'
import Login from './Pages/Auth/Login'
import SignUp from './Pages/Auth/SignUp'
import Blog from './Pages/Blog/Blog'
import Terms from './Pages/Terms/Terms'
import Conditions from './Pages/Terms/Conditions'
import NotFound from './Pages/404'
import ResetPassword from './Pages/Auth/ResetPassword'
import Logout from './Pages/Auth/Logout'
import Forgot from './Pages/Auth/Forgot'
import Webinar from './Pages/Webinar'
import DisabledModal from './Pages/DisabledModal'
import PromoWidget from './widgets/PromoWidget'

const App = () => {
  return (
    <>
      <Helmet>
        <meta property='og:locale' content='fr_FR' />
        <meta property='og:type' content='website' />
        <meta
          property='twitter:url'
          content={`${location.protocol}://${location.hostname}${location.pathname}`}
        />
        <meta
          property='og:url'
          content={`${location.protocol}://${location.hostname}${location.pathname}`}
        />
        <title>Qanoune</title>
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
          content={`${location.protocol}://${location.hostname}/logo_preview_h3eywm.png`}
        />
        <meta
          property='og:image'
          content={`${location.protocol}://${location.hostname}/logo_preview_h3eywm.png`}
        />
        <meta property='twitter:card' content='summary_large_image' />
      </Helmet>
      <PromoWidget />
      <Routes>
        <Route exact={true} path='/' element={<Home />} />
        <Route path='/Annuaire' element={<DirectoryPage />} />
        <Route path='/Guides/:id' element={<BlogView />} />
        <Route path='/Guides' element={<Blog />} />
        <Route path='/Blog/:id' element={<BlogView />} />
        <Route path='/Blog' element={<Blog />} />
        <Route path='/ServiceOffer' element={<ServiceOffer />} />
        <Route path='/Webinar' element={<Webinar />} />

        <Route path='/Plans' element={<Plans />} />
        <Route path='/Faq' element={<Faq />} />
        <Route path='/Account/:id' element={<DirectoryView />} />
        <Route path='/Logout' element={<Logout />} />
        <Route path='/Login' element={<Login />} />
        <Route path='/SignUp' element={<SignUp />} />
        <Route path='/Forgot' element={<Forgot />} />
        <Route path='/reset-password/:resetToken' element={<ResetPassword />} />

        <Route path='/Terms' element={<Terms />} />
        <Route path='/Conditions' element={<Conditions />} />
        <Route path='/Service' element={<Service />} />
        <Route path='/DisabledModal' element={<DisabledModal />} />

        <Route element={<NotFound />} />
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
