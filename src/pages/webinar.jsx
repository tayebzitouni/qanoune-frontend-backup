import Head from 'next/head'
import { useRouter } from 'next/router'
import Layout from 'src/Layouts/Layout'

import { useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from 'react-query'
import Footer from 'src/components/Footer/Footer'
import CustomNavbar from 'src/components/UI/CustomNavbar'

import WebinarItem from 'src/Layouts/Webinar/WebinarItem'

import { Fade } from 'react-awesome-reveal'
import { FaArrowLeft, FaSearch } from 'react-icons/fa'
import { axiosAPI } from 'src/axios'
import WebinarSinglePage from 'src/Layouts/Webinar/WebinarSinglePage'

const queryClient = new QueryClient()

const Page = () => {
  const router = useRouter()
  const { search } = router.query
  const URL = `${process.env.NEXT_PUBLIC_HOST}${router.asPath}`
  const [postId, setPostId] = useState(-1)

  const [searchValue, setSearchValue] = useState(search)
  const [filterData, setFilterData] = useState({
    search: searchValue,
  })

  return (
    <QueryClientProvider client={queryClient}>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>Webinaires & Podcasts</title>
        <meta
          name='description'
          content='vous trouverez ci-dessous les réponses aux questions les plus fréquentes'
        />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <div className='body_wrapper'>
        <CustomNavbar
          slogo='sticky_logo'
          mClass='menu_four'
          nClass='w_menu ml-auto mr-auto'
        />
        <section className='breadcrumb_area breadcrumb_area_webinar big_area'>
          <div className='container'>
            <div className='breadcrumb_content breadcrumb_content_webinar text-left'>
              <Fade direction='up'>
                <h1 className='f_p f_400 f_size_50 w_color l_height50 mb_20'>
                  Webinaires & <b>Podcasts</b>
                </h1>
              </Fade>
              {postId && postId === -1 ? (
                <Fade>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      setFilterData({
                        ...filterData,
                        search: searchValue,
                      })
                    }}
                  >
                    <div className='form-group search-form input-group width_65_percent'>
                      <input
                        type='text'
                        className='form-control b_radius'
                        placeholder='Mot clé'
                        name='search'
                        onChange={(event) => setSearchValue(event.target.value)}
                      />
                      <button type='submit'>
                        <FaSearch />
                      </button>
                    </div>
                  </form>
                  <div className='grb_btn_filter'>
                    <button
                      className={
                        filterData.filterValue === 'passed'
                          ? 'btn_filter active'
                          : 'btn_filter'
                      }
                      onClick={() =>
                        setFilterData({
                          ...filterData,
                          filterValue: 'passed',
                        })
                      }
                    >
                      Passé
                    </button>
                    <button
                      className={
                        filterData.filterValue === 'avenir'
                          ? 'btn_filter active'
                          : 'btn_filter'
                      }
                      onClick={() =>
                        setFilterData({
                          ...filterData,
                          filterValue: 'avenir',
                        })
                      }
                    >
                      Avenir
                    </button>
                    <button
                      className={
                        filterData.filterValue === 'free'
                          ? 'btn_filter active'
                          : 'btn_filter'
                      }
                      onClick={() =>
                        setFilterData({
                          ...filterData,
                          filterValue: 'free',
                        })
                      }
                    >
                      Gratuits
                    </button>
                    <button
                      className={
                        filterData.filterValue === 'paying'
                          ? 'btn_filter active'
                          : 'btn_filter'
                      }
                      onClick={() =>
                        setFilterData({
                          ...filterData,
                          filterValue: 'paying',
                        })
                      }
                    >
                      Payants
                    </button>
                  </div>
                </Fade>
              ) : (
                ''
              )}
            </div>
          </div>
        </section>

        {postId !== -1 ? (
          <Post postId={postId} setPostId={setPostId} />
        ) : (
          <Posts setPostId={setPostId} filter={filterData} />
        )}
        <Footer />
      </div>
    </QueryClientProvider>
  )
}

const getPostsByFilter = async (filter) => {
  const { data } = await axiosAPI().post('/events/search', filter)

  return data
}

function usePosts(filter) {
  return useQuery(['posts', filter], () => getPostsByFilter(filter))
}

const Posts = ({ setPostId, filter }) => {
  const { status, data, error, isFetching } = usePosts(filter)

  return (
    <>
      <section
        className={
          data && data.list && data.list.length
            ? 'webinar_area sec_pad'
            : 'sec_pad'
        }
      >
        <div className='container'>
          <div className='row'>
            <div className='col-lg-12 blog_grid_info'>
              <div className='row'>
                {status === 'loading' ? (
                  <h2>Chargement...</h2>
                ) : status === 'error' ? (
                  <span>Error: {error.message}</span>
                ) : (
                  <>
                    {data && data.list && data.list.length ? (
                      data.list.map((webinar) => (
                        <WebinarItem
                          id={webinar.id}
                          key={webinar.id}
                          slug={webinar.slug}
                          image={webinar.imageUrl}
                          title={webinar.title}
                          description={webinar.content}
                          subtitle={webinar.subtitle}
                          publishedAt={webinar.publishedAt}
                          price={webinar.price}
                          calendlyEvent={webinar.calendlyEvent}
                          videoUrl={webinar.videoUrl}
                          startAt={webinar.startAt}
                          endAt={webinar.endAt}
                          adminName='Admin'
                          country={webinar.country}
                          setPostId={setPostId}
                          className='col-sm-12 col-md-12 col-lg-6'
                        />
                      ))
                    ) : (
                      <div className='col-md-12 text-center mb-50'>
                        <h1>Aucun Résultat n'a éte trouvé</h1>
                      </div>
                    )}
                    <div>{isFetching ? 'Background Updating...' : ' '}</div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

const getPostById = async (id) => {
  const { data } = await axiosAPI().get(`/events/${id}`)
  return data
}

const usePost = (postId) => {
  return useQuery(['post', postId], () => getPostById(postId), {
    enabled: !!postId,
  })
}

const Post = ({ postId, setPostId }) => {
  const { status, data, error, isFetching } = usePost(postId)

  return (
    <section
      className={
        !postId || status === 'loading'
          ? 'sec_pad'
          : 'webinar_area sec_pad single'
      }
    >
      <div>
        {!postId || status === 'loading' ? (
          <div className='container'>
            <div className='row'>
              <div className='col-lg-12 blog_grid_info'>
                <h2>Chargement...</h2>
              </div>
            </div>
          </div>
        ) : status === 'error' ? (
          <span>Error: {error.message}</span>
        ) : (
          <>
            <div className='container'>
              <div className='row'>
                <div className='col-lg-12 blog_grid_info'>
                  <div className='row'>
                    <div className='zindex_up'>
                      <a
                        onClick={() => setPostId(-1)}
                        className='btn_orange btn_three'
                      >
                        <FaArrowLeft /> Retour
                      </a>
                    </div>
                    <WebinarSinglePage
                      id={data.id}
                      key={data.id}
                      slug={data.slug}
                      image={data.imageUrl}
                      title={data.title}
                      description={data.content}
                      subtitle={data.subtitle}
                      publishedAt={data.publishedAt}
                      price={data.price}
                      calendlyEvent={data.calendlyEvent}
                      videoUrl={data.videoUrl}
                      startAt={data.startAt}
                      endAt={data.endAt}
                      adminName='Admin'
                      country={data.country}
                      setPostId={setPostId}
                      className='col-sm-12 col-md-12 col-lg-12'
                    />
                  </div>
                </div>
              </div>
            </div>
            <div>{isFetching ? 'Chargement...' : ' '}</div>
          </>
        )}
      </div>
    </section>
  )
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
    >
      {page}
    </Layout>
  )
}

export default Page
