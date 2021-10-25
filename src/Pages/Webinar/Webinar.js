/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import axios from 'axios';
import {
  useQuery,
  useQueryClient,
  QueryClient,
  QueryClientProvider
} from 'react-query';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';
import WebinarItem from 'src/Pages/Webinar/WebinarItem';

import Reveal from 'react-reveal/Reveal/';
import { FaArrowLeft, FaSearch } from 'react-icons/fa';
import { axiosAPI } from 'src/axios';
import { Link, useLocation, useParams } from 'react-router-dom';
import queryString from 'query-string';
import WebinarSinglePage from './WebinarSinglePage';

const queryClient = new QueryClient();

function WebinarPage() {
  const [postId, setPostId] = React.useState(-1);

  let location = useLocation();
  var parsed = queryString.parse(location.search);
  const { search, filter_value } = parsed;

  const [searchValue, setSearchValue] = useState(search);
  const [filterValue, setFilterValue] = useState(filter_value);
  const [dataValue, setDataValue] = useState(null);

  const [filterData, setFilterData] = useState({
    search: searchValue
    // filterValue: filter_value
  });

  // useEffect(() => {
  //   console.log('filter data changed !!!!')
  // }, [filterData]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="body_wrapper">
        <CustomNavbar
          slogo="sticky_logo"
          mClass="menu_four"
          nClass="w_menu ml-auto mr-auto"
        />
        <section className="breadcrumb_area breadcrumb_area_webinar big_area">
          <div className="container">
            <div className="breadcrumb_content breadcrumb_content_webinar text-left">
              <Reveal effect="fadeInUp">
                <h1 className="f_p f_400 f_size_50 w_color l_height50 mb_20">
                  Webinaires & <b>Podcasts</b>
                </h1>
              </Reveal>
              {postId && postId == -1 ? (
                <Reveal effect="fadeIn">
                  <form
                    onSubmit={event => {
                      event.preventDefault();
                      setFilterData({
                        ...filterData,
                        search: searchValue
                      });
                      // console.log('hello wooorld FORM ', event.currentTarget);
                    }}
                  >
                    <div className="form-group search-form input-group width_65_percent">
                      <input
                        type="text"
                        className="form-control b_radius"
                        placeholder="Mot clé"
                        name="search"
                        onChange={event => setSearchValue(event.target.value)}
                      />
                      <button type="submit">
                        <FaSearch />
                      </button>
                    </div>
                  </form>
                  <div className="grb_btn_filter">
                    <button
                      className={
                        filterData.filterValue === 'passed'
                          ? 'btn_filter active'
                          : 'btn_filter'
                      }
                      onClick={() =>
                        setFilterData({
                          ...filterData,
                          filterValue: 'passed'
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
                          filterValue: 'avenir'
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
                          filterValue: 'free'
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
                          filterValue: 'paying'
                        })
                      }
                    >
                      Payants
                    </button>
                  </div>
                </Reveal>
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
        <FooterTwo FooterData={FooterData} />
      </div>
    </QueryClientProvider>
  );
}

const getPostsByFilter = async filter => {
  const { data } = await axiosAPI().post('/events/search', filter);
  // const { data } = await axios.post(
  //   `http://localhost:8080/public/api/v1/events/search`,
  //   filter
  // );
  return data;
};

function usePosts(filter) {
  return useQuery(['posts', filter], () => getPostsByFilter(filter));
}
// function usePosts() {
//   return useQuery('posts', async () => {
//     const { data } = await axios.get(
//       'https://jsonplaceholder.typicode.com/posts'
//     );
//     return data;
//   });
// }

function Posts({ setPostId, filter }) {
  const queryClient = useQueryClient();
  const { status, data, error, isFetching } = usePosts(filter);

  return (
    <>
      <section
        className={
          data && data.list && data.list.length
            ? 'webinar_area sec_pad'
            : 'sec_pad'
        }
      >
        <div className="container">
          <div className="row">
            <div className="col-lg-12 blog_grid_info">
              <div className="row">
                {status === 'loading' ? (
                  <h2>Chargement...</h2>
                ) : status === 'error' ? (
                  <span>Error: {error.message}</span>
                ) : (
                  <>
                    {data && data.list && data.list.length ? (
                      data.list.map(webinar => (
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
                          adminName="Admin"
                          country={webinar.country}
                          setPostId={setPostId}
                          className="col-sm-12 col-md-12 col-lg-6"
                        />
                      ))
                    ) : (
                      <div className="col-md-12 text-center mb-50">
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
  );
}

const getPostById = async id => {
  const { data } = await axiosAPI().get(`/events/${id}`);
  return data;
};

function usePost(postId) {
  return useQuery(['post', postId], () => getPostById(postId), {
    enabled: !!postId
  });
}

function Post({ postId, setPostId }) {
  console.log('🚀 ~ Post ~ postId', postId);
  const { status, data, error, isFetching } = usePost(postId);

  return (
    // <section className="webinar_area sec_pad single">
    <section
      className={
        !postId || status === 'loading'
          ? 'sec_pad'
          : 'webinar_area sec_pad single'
      }
    >
      <div>
        {!postId || status === 'loading' ? (
          <div className="container">
            <div className="row">
              <div className="col-lg-12 blog_grid_info">
                <h2>Chargement...</h2>
              </div>
            </div>
          </div>
        ) : status === 'error' ? (
          <span>Error: {error.message}</span>
        ) : (
          <>
            <div className="container">
              <div className="row">
                <div className="col-lg-12 blog_grid_info">
                  <div className="row">
                    <div className="zindex_up">
                      <a
                        onClick={() => setPostId(-1)}
                        href="#"
                        className="btn_orange btn_three"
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
                      adminName="Admin"
                      country={data.country}
                      setPostId={setPostId}
                      className="col-sm-12 col-md-12 col-lg-12"
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* <h1>{data.title}</h1>
          <div>
            <p>{data.body}</p>
          </div> */}
            <div>{isFetching ? 'Background Updating...' : ' '}</div>
          </>
        )}
      </div>
    </section>
  );
}

export default WebinarPage;
