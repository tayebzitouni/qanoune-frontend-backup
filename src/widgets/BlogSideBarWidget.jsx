import BlogCategoriesWidget from './BlogCategoriesWidget'
import BlogRecentPostsWidget from './BlogRecentPostsWidget'
import BlogSearchWidget from './BlogSearchWidget'
import BlogTagsWidget from './BlogTagsWidget'

const BlogRightSidebar = () => (
  <div className='blog-sidebar'>
    <BlogSearchWidget />
    <BlogRecentPostsWidget />
    <BlogCategoriesWidget />
    <BlogTagsWidget />
  </div>
)

export default BlogRightSidebar
