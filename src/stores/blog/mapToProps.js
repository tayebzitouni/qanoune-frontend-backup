import {
  fetchBlogsStart,
  fetchCategoriesStart,
  getBlogStart,
  fetchTagsStart,
  addCommentStart,
  setFilters,
} from './actions'
import { fetchCountriesStart } from '../directory/actions'

export const mapStateToProps = (state, ownProps) => ({
  filters: state.blog.filters,
  articles: state.blog.articles,
  categories: state.blog.categories,
  tags: state.blog.tags,
  totalBlogs: state.blog.totalBlogs,
  blog: state.blog.blog,
  countries: state.directory.countries,
  loading: state.blog.loading,
  pid: ownProps.pid,
})

export const mapDispatchToProps = (dispatch) => ({
  setFilters: (filter) => dispatch(setFilters(filter)),
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchArticles: (filters) => dispatch(fetchBlogsStart(filters)),
  fetchCategories: (pagination) => dispatch(fetchCategoriesStart(pagination)),
  onGetBlog: (id) => dispatch(getBlogStart(id)),
  fetchTags: (pagination) => dispatch(fetchTagsStart(pagination)),
  onAddComment: (data) => dispatch(addCommentStart(data)),
})
