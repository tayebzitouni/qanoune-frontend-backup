import { parse } from 'node-html-parser'
import AdminView from 'src/components/Blog/AdminView'
import BlogComments from 'src/components/Blog/BlogComments'
import BlogShare from 'src/components/Blog/BlogShare'
import Breadcrumb from 'src/components/Section/Breadcrumb'
import { v4 as uuidv4 } from 'uuid'
import ContentTable from './ContentTable'

import dynamic from 'next/dynamic'

const DCommentForm = dynamic(
  () => import('src/Layouts/Blog/CommentForm/CommentForm'),
  { ssr: false },
)

const BlogSingle = ({ blog, url }) => {
  const publishedAt = new Date(blog.publishedAt)
  const month = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
  }).format(publishedAt)
  const day = publishedAt.getDate()

  const articleDate = {
    month,
    day,
  }
  const author = `${blog.user.account.firstName} ${blog.user.account.lastName}`

  const rawContent = parse(blog.content)
  const headers = []
  for (const node of rawContent.childNodes) {
    if (node.rawTagName === 'h2') {
      const id = uuidv4()
      headers.push({ id, text: node.innerText })
      node.setAttribute('id', id)
      node.classList.add('anchor')
    }
  }

  return (
    <>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Guides juridique'
        description={blog.title}
      />

      <section className='blog_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-8 blog_sidebar_left'>
              <div className='blog_single mb_50'>
                <img
                  className='img-fluid'
                  src={
                    blog.imageUrl || 'https://dummyimage.com/640x500/eee/aaa'
                  }
                  alt={blog.title}
                />

                <div className='blog_content'>
                  <div className='post_date'>
                    <h2>
                      {articleDate.day} <span>{articleDate.month}</span>
                    </h2>
                  </div>
                  <div className='entry_post_info'>
                    By: <a>{author}</a>
                    <a>{blog.comments.length} Comments</a>
                  </div>
                  <h5 className='f_p f_size_20 f_500 t_color mb-30'>
                    {blog.title}
                  </h5>
                  <div
                    className='f_400 mb-30'
                    id='content'
                    dangerouslySetInnerHTML={{ __html: rawContent }}
                  />
                  <BlogShare articleUrl={url} slug={blog.slug} />

                  <AdminView account={blog.user.account} />
                </div>
              </div>
              <BlogComments blog={blog} />

              <div className='widget_title mt_100'>
                <h3 className='f_p f_size_20 t_color3'>
                  Laisser un commentaire
                </h3>
                <div className='border_bottom'></div>
              </div>
              <DCommentForm blogId={blog.id} />
            </div>
            <ContentTable headers={headers} />
          </div>
        </div>
      </section>
    </>
  )
}

export default BlogSingle
