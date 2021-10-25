import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from 'src/Pages/Home/mapToProps';
import Sectitle from "../Title/Sectitle";
import BlogItem from "./BlogItem";
import Reveal from 'react-reveal/Reveal';


const HomeBlog = ({ onFetchHomeArticles, homeArticles, sclass, loading }) => {

  useEffect(() => {
    onFetchHomeArticles();
  }, [onFetchHomeArticles]);

  return (
    <section className="h_blog_area sec_pad">
      <div className="container">
        <div className={`hosting_title max_width text-center`}>
          <Reveal effect="fadeInUp" duration={1300}>
            <h2 className={`f_p f_size_30 l_height50 f_400`}>
              Guides <b>Juridiques</b>
            </h2>
            {/* <h5 className="blog_subtitle">
              Parce que <b>« La loi ne protège pas ceux qui l'ignorent »</b> et
              que <b>« nul n’est censé ignorer la loi »</b>
            </h5> */}
          </Reveal>
          {/* <Reveal effect="fadeInUp" duration={1600}>
            <div className="m-5 text-left">
              <p className={`f_500 f_size_18 mb-0 text-left`}>
                Qanoune met à disposition régulièrement des guides juridiques,
                permettant d’informer sur les procédures juridiques applicables
                dans les différentes juridictions françaises, algériennes,
                marocaines, et tunisiennes. et ce, de manière simple et
                interactive.
              </p>
              <p>
                <span className="f_300  text-left text-orange">*</span> Les
                lecteurs peuvent échanger leurs expériences, ou poser leurs
                questions directement aux Experts rédacteurs du guide si besoin
                d’avantages d’éclairage !
              </p>
            </div>
          </Reveal> */}
        </div>
        <div className="row">
          {homeArticles && homeArticles.length
            ? homeArticles.map(article => (
                <BlogItem
                  id={article.slug}
                  key={article.slug}
                  image={article.imageUrl}
                  title={article.title}
                  description={article.subtitle}
                  publishedAt={article.publishedAt}
                  adminName="Admin"
                  comments={
                    article.comments
                      ? `${article.comments.length} Comments`
                      : '0 Comments'
                  }
                  country={article.country}
                  className="col-sm-12 col-md-6 col-lg-4"
                />
              ))
            : ''}
        </div>
      </div>
    </section>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(HomeBlog);
