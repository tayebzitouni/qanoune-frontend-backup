import { Article, ArticleSearch } from "./models/article";
import { Registration } from "./models/auth";
import { Category, CategorySearch } from "./models/category";
import { Comment } from "./models/comment";
import { ListResponse, Pager } from "./models/filters";
import { CountriesList, Listing, ListingSearch, SpecialitiesList } from "./models/listing";
import { Product, ProductSearch } from "./models/product";
import { Skill, SkillSearch } from "./models/skill";
import { Tag, TagSearch } from "./models/tag";
import { Webinar, WebinarSearch } from "./models/webinar";

export interface IAPI {
    getProducts: (query: ProductSearch & Pager) => Promise<ListResponse<Product>>;
    getCategories: (query: CategorySearch & Pager) => Promise<ListResponse<Category>>;
    getSkills: (query: SkillSearch & Pager) => Promise<ListResponse<Skill>>;
    getTags: (query: TagSearch & Pager) => Promise<ListResponse<Tag>>;
    getProfessions: () => Promise<SpecialitiesList>
    getCountries:  () => Promise<CountriesList>
    makeComment: (comment: Comment) => Promise<Comment>
    getArticles: (query: ArticleSearch & Pager) => Promise<ListResponse<Article>>
    getArticle: (id: string) => Promise<Article>
    getWebinars: (query: WebinarSearch & Pager) => Promise<ListResponse<Webinar>>
    getListings: (query: ListingSearch & Pager) => Promise<ListResponse<Listing>>
    getListing: (id: string) => Promise<Listing>
    register: (payload: Registration) => Promise<void>
}
