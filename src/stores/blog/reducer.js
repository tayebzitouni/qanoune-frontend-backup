import {
  FETCH_BLOGS_START,
  FETCH_BLOGS_SUCCESS,
  FETCH_BLOGS_FAILED,
  GET_BLOG_START,
  GET_BLOG_SUCCESS,
  GET_BLOG_FAILED,
  FETCH_CATEGORIES_START,
  FETCH_CATEGORIES_SUCCESS,
  FETCH_CATEGORIES_FAILED,
  FETCH_TAGS_START,
  FETCH_TAGS_SUCCESS,
  FETCH_TAGS_FAILED,
  ADD_COMMENT_START,
  ADD_COMMENT_SUCCESS,
  ADD_COMMENT_FAILED,
  SET_FILTER,
} from './constants'

export const initialState = {
  articles: [],
  tags: [],
  categories: [],
  totalBlogs: 0,
  filters: {
    country: '',
    search: '',
    category: '',
    page: 0,
    pageSize: 6,
  },
  loading: true,
}

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_BLOGS_START:
      return {
        ...state,
        loading: true,
      }
    case FETCH_BLOGS_SUCCESS:
      return {
        ...state,
        articles: action.articles,
        totalBlogs: action.totalBlogs,
        loading: false,
      }
    case FETCH_BLOGS_FAILED:
      return {
        ...state,
        loading: false,
      }

    case GET_BLOG_START:
      return {
        ...state,
        loading: true,
      }
    case GET_BLOG_SUCCESS:
      return {
        ...state,
        blog: action.blog,
        loading: false,
      }
    case GET_BLOG_FAILED:
      return {
        ...state,
        loading: false,
      }

    case FETCH_CATEGORIES_START:
      return {
        ...state,
        loading: true,
      }
    case FETCH_CATEGORIES_SUCCESS:
      return {
        ...state,
        categories: action.categories,
        totalCategories: action.totalCategories,
        loading: false,
      }
    case FETCH_CATEGORIES_FAILED:
      return {
        ...state,
        loading: false,
      }

    case FETCH_TAGS_START:
      return {
        ...state,
        loading: true,
      }
    case FETCH_TAGS_SUCCESS:
      return {
        ...state,
        tags: action.tags,
        totalTags: action.totalTags,
        loading: false,
      }
    case FETCH_TAGS_FAILED:
      return {
        ...state,
        loading: false,
      }
    case ADD_COMMENT_START:
      return {
        ...state,
        loading: true,
      }
    case ADD_COMMENT_SUCCESS:
      return {
        ...state,
        blog: {
          ...state.blog,
          comments: [...state.blog.comments, action.comment.data],
        },
        loading: false,
      }
    case ADD_COMMENT_FAILED:
      return {
        ...state,
        loading: false,
      }
    case SET_FILTER:
      return { ...state, filters: action.filters }

    default:
      return state
  }
}

export default reducer
