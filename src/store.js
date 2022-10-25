import window from 'global'
import { createWrapper } from 'next-redux-wrapper'
import { applyMiddleware, compose, createStore } from 'redux'
import createSagaMiddleware from 'redux-saga'
import { watchServiceOffer } from './Layouts/ServiceOffer'
import createReducer from './reducers'
import { watchAuth } from './stores/auth'
import { watchBlog } from './stores/blog'
import { watchAccount } from './stores/directory'

const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose
const rootReducer = createReducer()
const sagaMiddleware = createSagaMiddleware()

const configureStore = () => {
  const store = createStore(
    rootReducer,
    composeEnhancers(applyMiddleware(sagaMiddleware)),
  )

  sagaMiddleware.run(watchBlog)
  sagaMiddleware.run(watchAccount)
  sagaMiddleware.run(watchAuth)
  sagaMiddleware.run(watchServiceOffer)
  return store
}

const store = configureStore()

// assigning store to next wrapper
const makeStore = () => store

export const wrapper = createWrapper(makeStore)
