import LegacyAPI from './legacy.api'
import MockAPI from "./mock.api";
const api = process.env.USE_MOCK_API === 'true' ? new MockAPI() : new LegacyAPI()
export default api
