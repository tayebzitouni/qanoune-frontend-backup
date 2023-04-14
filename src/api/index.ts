import LegacyAPI from './legacy.api'
import MockAPI from "./mock.api";

const api = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true' ? MockAPI :  LegacyAPI
export default api
