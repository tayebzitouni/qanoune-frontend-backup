import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Switch } from 'react-router-dom';
import ReactGA from 'react-ga';
import { createBrowserHistory } from 'history';
/*------ Pages-----*/
import Service from './Pages/Service/Service';
import Directory from './Pages/Directory/Directory';
import BlogView from './Pages/Blog/BlogView';
import ServiceOffer from './Pages/ServiceOffer/ServiceOffer';
import ScrollToTopRoute from './ScrollToTopRoute';
import Home from './Pages/Home/Home';
import Plans from './Pages/Plans/Plans';
import Faq from './Pages/FAQ/Faq';
import DirectoryView from './Pages/Directory/DirectoryView';
import Login from './Pages/Auth/Login';
import SignUp from './Pages/Auth/SignUp';
import Blog from './Pages/Blog/Blog';
import Terms from './Pages/Terms/Terms';
import Conditions from './Pages/Terms/Conditions';
import NotFound from './Pages/404';
import ResetPassword from './Pages/Auth/ResetPassword';
import Logout from './Pages/Auth/Logout';
import Forgot from './Pages/Auth/Forgot';
import Webinar from './Pages/Webinar';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import DisabledModal from './Pages/DisabledModal';

const history = createBrowserHistory();

// Initialize google analytics page view tracking
history.listen((location) => {
  ReactGA.initialize('G-1KJ7N5PXWL');
  ReactGA.set({ page: location.pathname }); // Update the user's current page
  ReactGA.pageview(location.pathname); // Record a pageview for the given page
});

const helmetContext = {};

const App = ({ hideLoader }) => {
  const [classname, setClassname] = useState('');

  const closePromo = () => {
    localStorage.setItem('hide', true);
    setClassname('hidden');
  };

  useEffect(() => {
    hideLoader();
    if (localStorage.getItem('hide') === 'true') {
      setClassname('hidden');
    } else {
      setClassname('');
    }
  }, [hideLoader, classname]);

  return (
    <HelmetProvider context={helmetContext}>
      <Router history={history}>
        <Helmet>
          <title>Qanoune</title>
          <meta
            name='description'
            content='Qanoune l’annuaire numérique des professionnels du droit et de la comptabilité Zone France-Maghreb. Jamais la recherche d’avocats, huissiers, notaires, experts comptables, n’a été plus facile, consultez des experts dans leurs domaines.'
          />
        </Helmet>

        <aside className={`promo-bar ${classname}`}>
          Démarrez dès aujourd'hui avec notre remise bienvenue de 50% sur
          l'offre d'adhésion{' '}
          <a href='/SignUp?plan=plan-oustad'>
            <b>OUSTAD</b>
          </a>
          .
          <button className='close-promo' onClick={() => closePromo()}>
            X
          </button>
        </aside>
        <Switch>
          <ScrollToTopRoute exact={true} path={'/'} component={Home} />
          <ScrollToTopRoute path='/Annuaire' component={Directory} />
          <ScrollToTopRoute
            path='/guides-juridiques/:id'
            component={BlogView}
          />
          <ScrollToTopRoute path='/guides-juridiques' component={Blog} />
          <ScrollToTopRoute path='/Blog/:id' component={BlogView} />
          <ScrollToTopRoute path='/Blog' component={Blog} />
          <ScrollToTopRoute path='/ServiceOffer' component={ServiceOffer} />
          <ScrollToTopRoute path='/Webinar' component={Webinar} />

          <ScrollToTopRoute path='/Plans' component={Plans} />
          <ScrollToTopRoute path='/Faq' component={Faq} />
          <ScrollToTopRoute path='/Account/:id' component={DirectoryView} />
          <ScrollToTopRoute path='/Logout' component={Logout} />
          <ScrollToTopRoute path='/Login' component={Login} />
          <ScrollToTopRoute path='/SignUp' component={SignUp} />
          <ScrollToTopRoute path='/Forgot' component={Forgot} />
          <ScrollToTopRoute
            path='/reset-password/:resetToken'
            component={ResetPassword}
          />

          <ScrollToTopRoute path='/Terms' component={Terms} />
          <ScrollToTopRoute path='/Conditions' component={Conditions} />
          <ScrollToTopRoute path='/Service' component={Service} />
          <ScrollToTopRoute path='/DisabledModal' component={DisabledModal} />

          <ScrollToTopRoute component={NotFound} />
        </Switch>
      </Router>
    </HelmetProvider>
  );
};

export default App;
