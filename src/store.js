/**
 * Create the store with the combined reducers
 */
import { createStore, applyMiddleware, compose } from 'redux';
import createSagaMiddleware from 'redux-saga';
import createReducer from './reducers';
import { watchBlog } from './Pages/Blog';
import { watchAccount } from './Pages/Directory';
import { watchHome } from './Pages/Home';
import { watchAuth } from './Pages/Auth';
import { watchServiceOffer } from './Pages/ServiceOffer';
// import { watchUser } from './features/User';
// import { watchAuth } from './Layout';

const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;
const rootReducer = createReducer();
const sagaMiddleware = createSagaMiddleware();

export default function configureStore() {
  const store = createStore(
    rootReducer,
    composeEnhancers(applyMiddleware(sagaMiddleware)),
  );

  sagaMiddleware.run(watchBlog);
  sagaMiddleware.run(watchAccount);
  sagaMiddleware.run(watchHome);
  sagaMiddleware.run(watchAuth);
  sagaMiddleware.run(watchServiceOffer);
  // sagaMiddleware.run(watchUser);
  // sagaMiddleware.run(watchAuth);
  return store;
}
