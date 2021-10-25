import React from 'react';
import Blogrightsidebar from 'src/Pages/Blog/BlogForm/BlogRightSidebar';
import ServiceData from '../Service/ServiceData';
import BlogItem from './BlogItem';

const RelatedBlogs =()=>{
    return (
      <div className="blog_post">
        <div className="widget_title">
          <h3 className="f_p f_size_20 t_color3">Related Post</h3>
          <div className="border_bottom"></div>
        </div>
        <div className="row">
          <BlogItem
            id="1"
            image="post_img_2.png"
            title="SuperEasy Ways To Learn Everything About LAWYER"
            description="Lorem ipsum dolor sit amet consectetur adipiscing elit ut aliquam, purus sit amet luctus venenatis, lectus magna fringilla urna, porttitor rhoncus dolor purus"
            publishedAt="March 20, 2021"
            adminName="Christian Bale"
            comments="3 Comments"
            country="DZA"
            className="col-sm-12 col-md-12 col-lg-6"
          />
          <BlogItem
            id="1"
            image="post_img_1.png"
            title="SuperEasy Ways To Learn Everything About LAWYER"
            description="Lorem ipsum dolor sit amet consectetur adipiscing elit ut aliquam, purus sit amet luctus venenatis, lectus magna fringilla urna, porttitor rhoncus dolor purus"
            publishedAt="March 20, 2021"
            adminName="Christian Bale"
            comments="3 Comments"
            country="DZA"
            className="col-sm-12 col-md-12 col-lg-6"
          />
        </div>
      </div>
    );
}
export default RelatedBlogs;