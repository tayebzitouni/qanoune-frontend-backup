import React, { useEffect, useState, useLayoutEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

/*------ Pages-----*/
import Service from './Pages/Service/Service'
import Directory from './Pages/Directory/Directory'
import BlogView from './Pages/Blog/BlogView'
import ServiceOffer from './Pages/ServiceOffer/ServiceOffer'
import Home from './Pages/Home/Home'
import Plans from './Pages/Plans/Plans'
import Faq from './Pages/FAQ/Faq'
import DirectoryView from './Pages/Directory/DirectoryView'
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
import { Helmet } from 'react-helmet-async'
import DisabledModal from './Pages/DisabledModal'

const Wrapper = ({ children }) => {
  const location = useLocation()
  useLayoutEffect(() => {
    document.documentElement.scrollTo(0, 0)
  }, [location.pathname])
  return children
}

const App = ({ hideLoader }) => {
  const [classname, setClassname] = useState('')

  const closePromo = () => {
    localStorage.setItem('hide', true)
    setClassname('hidden')
  }

  useEffect(() => {
    hideLoader()
    if (localStorage.getItem('hide') === 'true') {
      setClassname('hidden')
    } else {
      setClassname('')
    }
  }, [hideLoader, classname])

  return (
    <Wrapper>
      <Helmet>
        <title>Qanoune</title>
        <meta
          name='description'
          content='Qanoune l’annuaire numérique des professionnels du droit et de la comptabilité Zone France-Maghreb. Jamais la recherche d’avocats, huissiers, notaires, experts comptables, n’a été plus facile, consultez des experts dans leurs domaines.'
        />
      </Helmet>

      <aside className={`promo-bar ${classname}`}>
        Démarrez dès aujourd'hui avec notre remise bienvenue de 50% sur l'offre
        d'adhésion{' '}
        <a href='/SignUp?plan=plan-oustad'>
          <b>OUSTAD</b>
        </a>
        .
        <button className='close-promo' onClick={() => closePromo()}>
          X
        </button>
      </aside>

      <Routes>
        <Route exact={true} path='/' element={<Home />} />
        <Route path='/Annuaire' element={<Directory />} />
        <Route path='/guides-juridiques/:id' element={<BlogView />} />
        <Route path='/guides-juridiques' element={<Blog />} />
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
    </Wrapper>
  )
}

export default App
