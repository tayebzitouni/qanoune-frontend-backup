import webinarFactory from "./factories/webinarFactory";
import { IAPI } from "./interfaces";

export default class MockAPI implements IAPI {
    getWebinars = async () => {
        const count = 6
        return {count, totalPage: 2, items: webinarFactory.buildList(count)}
    }

}