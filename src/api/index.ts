import LegacyAPI from "./legacy.api";
import MockAPI from "./mock.api";
console.log(process.env);

const api = process.env.NODE_ENV === 'development' ? new MockAPI() : new LegacyAPI()

export default api