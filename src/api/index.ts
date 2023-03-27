import LegacyAPI from './legacy.api'
// import MockAPI from "./mock.api";
// const api = process.env.NODE_ENV === 'development' ? new MockAPI() : new LegacyAPI()
// export default api
const api = new LegacyAPI()
export default api
