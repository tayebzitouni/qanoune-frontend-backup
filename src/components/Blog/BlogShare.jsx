import React from 'react'
import { FaFacebook, FaLinkedin, FaTwitter } from 'react-icons/fa'
const BlogShare = ({ slug, articleUrl }) => (
  <div className='post_share'>
    <div className='post-nam'> Partage</div>
    <div className='flex'>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${articleUrl}`}>
        <FaFacebook />
        &nbsp;Facebook
      </a>
      <a href={`https://twitter.com/share?text=${slug}&url=${articleUrl}`}>
        <FaTwitter />
        &nbsp; Twitter
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${articleUrl}`}
      >
        <FaLinkedin />
        &nbsp;LinkedIn
      </a>
    </div>
  </div>
)

export default BlogShare
