import Link from 'next/link'
import { useRouter } from 'next/router'
import React from 'react'

import { Tag } from '@/api/models/tag'

type Props = {
  tags: Tag[]
}

const BlogTagCloud = ({ tags }: Props) => {
  const router = useRouter()
  return (
    <div className='widget sidebar_widget widget_tag_cloud mt_60'>
      <div className='widget_title'>
        <h3 className='f_p f_size_20 t_color3'>Tags</h3>
        <div className='border_bottom'></div>
      </div>
      <div className='post-tags'>
        {tags.map((tag) => (
          <Link
            href={{
              pathname: router.pathname,
              query: { ...router.query, tag: tag.slug },
            }}
            key={tag.slug}
          >
            {tag.displayName}
          </Link>
        ))}
      </div>
    </div>
  )
}
export default BlogTagCloud
