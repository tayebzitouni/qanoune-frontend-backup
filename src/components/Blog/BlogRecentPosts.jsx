import { Link } from 'react-router-dom'

const BlogItem = ({ post }) => {
  const articleDate = new Date(post.publishedAt).toLocaleDateString('fr-FR', {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  return (
    <div className='media post_item'>
      {post.imageUrl ? (
        <img src={post.imageUrl} alt={post.title} height='70' />
      ) : (
        <img
          src='https://dummyimage.com/640x500/eee/aaa'
          alt={post.title}
          height='70'
        />
      )}
      <div className='media-body'>
        <Link to={`/guides/${post.id}`}>
          <h3 className='f_size_16 f_p f_400'>{post.title}</h3>
        </Link>
        <div className='entry_post_info'>
          <span>By Admin | {articleDate}</span>
        </div>
      </div>
    </div>
  )
}

const BlogRecentPosts = ({ articles, onSelect }) => {
  const recent = articles.slice(0, 3)
  return (
    <div className='widget sidebar_widget widget_recent_post mt_60'>
      <div className='widget_title'>
        <h3 className='f_p f_size_20 t_color3'>Articles récents</h3>
        <div className='border_bottom'></div>
      </div>
      {recent.map((post) => (
        <BlogItem post={post} key={post.id} />
      ))}
    </div>
  )
}

export default BlogRecentPosts
