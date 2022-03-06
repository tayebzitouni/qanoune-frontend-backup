import { axiosAPI } from 'src/axios'

export const fetchBlogs = (data) => {
  return axiosAPI().post(`/articles/search`, data)
}

export const getBlog = (id) => {
  return axiosAPI().get(`/articles/${id}`)
}

export const fetchCategories = () => {
  return axiosAPI().get(`/categories`)
}

export const fetchTags = () => {
  return axiosAPI().get(`/tags?page=0&limit=20`)
}

export const addComment = (data) => {
  return axiosAPI().post(`/comments/add/to/article`, data)
}
