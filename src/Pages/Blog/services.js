import { axiosAPI, privateAxiosAPI } from 'src/axios';

// export const fetchBlogs = (pagination) => {
//   return axiosAPI().get(
//     `/articles?page=${pagination.page}&limit=${pagination.pageSize}&published=true&search=${pagination.search}`
//   );
// };

export const fetchBlogs = filter => {
  return axiosAPI().post(`/articles/search`, {
    ...filter,
    limit: filter.pageSize
  });
};

export const getBlog = id => {
  return axiosAPI().get(`/articles/${id}`);
};

export const fetchCategories = () => {
  return axiosAPI().get(`/categories`);
};

export const fetchTags = () => {
  return axiosAPI().get(`/tags?page=0&limit=20`);
};

/** @_this_is_not_a_public_end_point */
/** @_or_maybe_yes_xD  */

export const addComment = data => {
  // return privateAxiosAPI().post(`/comments/add/to/article`, data);
  return axiosAPI().post(`/comments/add/to/article`, data);
};
