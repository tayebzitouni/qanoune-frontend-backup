import React from 'react'

import Comment from '@/components/Blog/Comment'
const BlogComments = ({ comments }) => {
  return (
    <>
      <div className='widget_title mt_100'>
        <h3 className='f_p f_size_20 t_color3'>
          {comments?.length || 0} Commentaires
        </h3>
        <div className='border_bottom'></div>
      </div>
      {comments.length && (
        <ul className='comment-box list-unstyled mb-0'>
          {comments.map((comment, key) => (
            <Comment comment={comment} key={key} />
          ))}
        </ul>
      )}
    </>
  )
}

export default BlogComments
