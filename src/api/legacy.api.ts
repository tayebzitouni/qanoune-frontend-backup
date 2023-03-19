import { IAPI } from "./interfaces";
import { ArticleSearch, Article } from "./models/article";
import { Category, CategorySearch } from "./models/category";
import { Comment } from "./models/comment";
import { ListResponse, Pager } from "./models/filters";
import { CountriesList, Listing, ListingSearch, SpecialitiesList } from "./models/listing";
import { PlanSearch, Plan } from "./models/plan";
import { Skill, SkillSearch } from "./models/skill";
import { Tag, TagSearch } from "./models/tag";
import { Webinar, WebinarSearch } from "./models/webinar";

export default class LegacyAPI implements IAPI {
    getPlans: (query: PlanSearch & Pager) => Promise<ListResponse<Plan>>;
    getCategories: (query: CategorySearch & Pager) => Promise<Category[]>;
    getSkills: (query: SkillSearch & Pager) => Promise<Skill[]>;
    getTags: (query: TagSearch & Pager) => Promise<Tag[]>;
    makeComment: (comment: Comment) => Promise<Comment>;
    getCountries: () => Promise<CountriesList>;
    getProfessions: () => Promise<SpecialitiesList>;
    getArticles: (query: ArticleSearch & Pager) => Promise<ListResponse<Article>>;
    getArticle: (id: string) => Promise<Article>;
    getListing: (id: string) => Promise<Listing>;

    getListings = async (query: ListingSearch & Pager): Promise<ListResponse<Listing>> => {
       const rest = await fetch(`${process.env.BACKEND_URL}/public/api/v1/directory`)
       return rest.json() as unknown as ListResponse<Listing>
    }

    getWebinars = async (query: WebinarSearch & Pager): Promise<ListResponse<Webinar>> => {
       const rest = await fetch(`${process.env.BACKEND_URL}/public/api/v1/events`)
       return rest.json() as unknown as ListResponse<Webinar>
    }
}