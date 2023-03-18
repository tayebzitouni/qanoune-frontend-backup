import { ListResponse } from "./models/filters";
import { Webinar } from "./models/webinar";

export interface IAPI {
    getWebinars: () => Promise<ListResponse<Webinar>>
}