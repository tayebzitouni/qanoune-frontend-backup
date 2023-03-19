import { Article, ArticleSearch } from "./models/article";
import { Category, CategorySearch } from "./models/category";
import { Comment } from "./models/comment";
import { ListResponse, Pager } from "./models/filters";
import { Listing, ListingSearch, SpecialitiesList } from "./models/listing";
import { Plan, PlanSearch } from "./models/plan";
import { Skill, SkillSearch } from "./models/skill";
import { Tag, TagSearch } from "./models/tag";
import { Webinar, WebinarSearch } from "./models/webinar";

export interface IAPI {
    getCategories: (query: CategorySearch & Pager) => Promise<Category[]>;
    getSkills: (query: SkillSearch & Pager) => Promise<Skill[]>;
    getTags: (query: TagSearch & Pager) => Promise<Tag[]>;
    getPlans: (query: PlanSearch & Pager) => Promise<ListResponse<Plan>>;
    getProfessions: () => Promise<SpecialitiesList>
    makeComment: (comment: Comment) => Promise<Comment>
    getArticles: (query: ArticleSearch & Pager) => Promise<ListResponse<Article>>
    getArticle: (id: string) => Promise<Article>
    getWebinars: (query: WebinarSearch & Pager) => Promise<ListResponse<Webinar>>
    getListings: (query: ListingSearch & Pager) => Promise<ListResponse<Listing>>
    getListing: (id: string) => Promise<Listing>
}