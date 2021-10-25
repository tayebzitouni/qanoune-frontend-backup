import React from 'react';
import Blogrightsidebar from 'src/Pages/Blog/BlogForm/BlogRightSidebar';
import Bloglistitem from './Bloglistitem';
import Pagination from '../../UI/Pagination';
import ServiceData from '../../Service/ServiceData';

const Bloglists = () => {
  return (
    <section className="blog_area sec_pad">
      <div className="container">
        <div className="row">
          <div className="col-lg-8">
            <Bloglistitem ServiceData={ServiceData} />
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
export default Bloglists;
