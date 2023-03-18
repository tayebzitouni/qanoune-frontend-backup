import { IAPI } from "./interfaces";
import { ListResponse } from "./models/filters";
import { Webinar } from "./models/webinar";

export default class LegacyAPI implements IAPI {
    getWebinars = async (): Promise<ListResponse<Webinar>> => {
       const rest = await fetch(`${process.env.BACKEND_URL}/public/api/v1/events`)
       return rest.json() as unknown as ListResponse<Webinar>
    }
}