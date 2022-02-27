import React from 'react'
import App from './App'
import ReactDOM from 'react-dom'
import { BrowserRouter } from 'react-router-dom'

import { Provider } from 'react-redux'
import ReactGA from 'react-ga'
import { createBrowserHistory } from 'history'
import { HelmetProvider } from 'react-helmet-async'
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

const loader = document.querySelector('#preloader')

// if you want to show the loader when React loads data again
const showLoader = () => loader.classList.remove('loader--hide')
const hideLoader = () => loader.classList.add('loader--hide')

const store = configureStore()
const helmetContext = {}

const app = (
  <React.StrictMode>
    <HelmetProvider context={helmetContext}>
      <BrowserRouter>
        <Provider store={store}>
          <App hideLoader={hideLoader} showLoader={showLoader} />
        </Provider>
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
)
setTimeout(
  () =>
    // the show/hide functions are passed as props
    ReactDOM.render(app, document.getElementById('root')),
  1000,
)
