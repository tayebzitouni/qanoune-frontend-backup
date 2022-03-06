import BlogRecentPostsWidget from './BlogRecentPostsWidget'
import BlogCategoriesWidget from './BlogCategoriesWidget'
import BlogTagsWidget from './BlogTagsWidget'
import BlogSearchWidget from './BlogSearchWidget'

const BlogRightSidebar = () => (
  <div className='blog-sidebar'>
    <BlogSearchWidget />
    <BlogRecentPostsWidget />
    <BlogCategoriesWidget />
    <BlogTagsWidget />
  </div>
)

export default BlogRightSidebar
