import {
  fetchBlogsStart,
  fetchCategoriesStart,
  getBlogStart,
  fetchTagsStart,
  addCommentStart
} from './actions';

export const mapStateToProps = state => ({
         blogs: state.blog.blogs,
         categories: state.blog.categories,
         tags: state.blog.tags,
         totalBlogs: state.blog.totalBlogs,
         blog: state.blog.blog,
         loading: state.blog.loading
       });

export const mapDispatchToProps = dispatch => {
  return {
    onFetchBlogs: pagination => dispatch(fetchBlogsStart(pagination)),
    onFetchCategories: pagination => dispatch(fetchCategoriesStart(pagination)),
    onGetBlog: id => dispatch(getBlogStart(id)),
    onFetchTags: pagination => dispatch(fetchTagsStart(pagination)),
    onAddComment: data => dispatch(addCommentStart(data)),
  };
};
