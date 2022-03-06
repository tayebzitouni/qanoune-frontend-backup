import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'

const BlogTagCloud = ({ tags, fetchTags }) => {
  useEffect(() => {
    fetchTags()
  }, [])
  return (
    <div className='widget sidebar_widget widget_tag_cloud mt_60'>
      <div className='widget_title'>
        <h3 className='f_p f_size_20 t_color3'>Tags</h3>
        <div className='border_bottom'></div>
      </div>
      <div className='post-tags'>
        {tags.map((tag, index) => (
          <Link to='/Guides' key={index}>
            {tag.displayName}
          </Link>
        ))}
      </div>
    </div>
  )
}

export default BlogTagCloud
