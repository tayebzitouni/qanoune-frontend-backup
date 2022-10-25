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

export function fetchBlogsStart(filters) {
  return {
    type: FETCH_BLOGS_START,
    filters,
  }
}
export function fetchBlogsSuccess(list, count) {
  return {
    type: FETCH_BLOGS_SUCCESS,
    articles: list,
    totalBlogs: count,
  }
}
export function fetchBlogsFailed() {
  return {
    type: FETCH_BLOGS_FAILED,
  }
}

// Get Article by ID
export function getBlogStart(id) {
  return {
    type: GET_BLOG_START,
    id,
    blog: null,
  }
}
export function getBlogSuccess(blog) {
  return {
    type: GET_BLOG_SUCCESS,
    blog: blog,
  }
}
export function getBlogFailed() {
  return {
    type: GET_BLOG_FAILED,
    blog: null,
  }
}

export function fetchCategoriesStart(pagination) {
  return {
    type: FETCH_CATEGORIES_START,
    pagination,
  }
}
export function fetchCategoriesSuccess(list, count) {
  return {
    type: FETCH_CATEGORIES_SUCCESS,
    categories: list,
    totalCategories: count,
  }
}
export function fetchCategoriesFailed() {
  return {
    type: FETCH_CATEGORIES_FAILED,
  }
}

export function fetchTagsStart(pagination) {
  return {
    type: FETCH_TAGS_START,
    pagination,
  }
}
export function fetchTagsSuccess(list, count) {
  return {
    type: FETCH_TAGS_SUCCESS,
    tags: list,
    totalTags: count,
  }
}
export function fetchTagsFailed() {
  return {
    type: FETCH_TAGS_FAILED,
  }
}

// add comment
export function addCommentStart(data) {
  return {
    type: ADD_COMMENT_START,
    data,
  }
}
export function addCommentSuccess(data) {
  return {
    type: ADD_COMMENT_SUCCESS,
    comment: data,
  }
}
export function addCommentFailed() {
  return {
    type: ADD_COMMENT_FAILED,
  }
}

export function setFilters(filters) {
  return {
    type: SET_FILTER,
    filters,
  }
}
