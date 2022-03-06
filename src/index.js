import React from 'react'
import App from './App'
import ReactDOM from 'react-dom'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import ReactGA from 'react-ga'
import { createBrowserHistory } from 'history'
import { HelmetProvider } from 'react-helmet-async'
import { CookiesProvider } from 'react-cookie'

import configureStore from './store'

import './assets/themify-icon/themify-icons.css'
import './assets/simple-line-icon/simple-line-icons.css'
import './assets/font-awesome/css/all.css'
import './assets/elagent/style.css'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import './assets/animate.css'
import './assets/main.css'
import './assets/responsive.css'
import 'popper.js'

const history = createBrowserHistory()

// Initialize google analytics page view tracking
history.listen((location) => {
  ReactGA.initialize('G-1KJ7N5PXWL')
  ReactGA.set({ page: location.pathname }) // Update the user's current page
  ReactGA.pageview(location.pathname) // Record a pageview for the given page
})

const store = configureStore()
const helmetContext = {}

const app = (
  <React.StrictMode>
    <HelmetProvider context={helmetContext}>
      <BrowserRouter>
        <CookiesProvider>
          <Provider store={store}>
            <App />
          </Provider>
        </CookiesProvider>
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
)
setTimeout(() => ReactDOM.render(app, document.getElementById('root')), 1000)
