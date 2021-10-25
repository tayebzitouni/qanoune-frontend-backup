import React from 'react';
import Blogrightsidebar from 'src/Pages/Blog/BlogForm/BlogRightSidebar';
import BlogGridItem from './BlogGridItem';
import ServiceData from '../../Service/ServiceData';
import Pagination from '../../UI/Pagination';

const BlogGrid = () => {
  return (
    <section className="blog_area_two sec_pad">
      <div className="container">
        <div className="row">
          <div className="col-lg-8 blog_grid_info">
            <div className="row">
              <BlogGridItem
                date="14"
                month="jan"
                image="blog_grid_1.jpg"
                Title="Why I say old chap that is."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="3"
              />
              <BlogGridItem
                date="15"
                month="Apr"
                image="blog_grid_2.jpg"
                Title="Oxford bum bag gutted."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="2"
              />
              <BlogGridItem
                date="10"
                month="jan"
                image="blog_grid_3.jpg"
                Title="Kell at public school chee."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="3"
              />
              <BlogGridItem
                date="7"
                month="Apr"
                image="blog_grid_4.jpg"
                Title="Oxford bum bag gutted."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="2"
              />
              <BlogGridItem
                date="14"
                month="jan"
                image="blog_grid_5.jpg"
                Title="Why I say old chap that is."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="3"
              />
              <BlogGridItem
                date="15"
                month="Apr"
                image="blog_grid_6.jpg"
                Title="Oxford bum bag gutted."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="2"
              />
              <BlogGridItem
                date="10"
                month="jan"
                image="blog_grid_7.jpg"
                Title="Kell at public school chee."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="3"
              />
              <BlogGridItem
                date="7"
                month="Apr"
                image="blog_grid_8.jpg"
                Title="Oxford bum bag gutted."
                description="Only a quid bobby brilliant bugger Jeffrey owt to do with me lurgy blimey.!"
                btn="Read More"
                comment="2"
              />
            </div>
            <Pagination />
          </div>
          <div className="col-lg-4">
            <Blogrightsidebar ServiceData={ServiceData} />
          </div>
        </div>
      </div>
    </section>
  );
};
export default BlogGrid;
