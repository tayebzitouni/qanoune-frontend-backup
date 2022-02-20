import React from 'react';
import Reveal from 'react-reveal/Reveal/';

const Breadcrumb = (props) => {
  var { title, description, breadcrumbClass } = props;
  return (
    <section className={`${breadcrumbClass}`}>
      <div className='container'>
        <div className='breadcrumb_content text-center'>
          <Reveal effect='fadeInUp'>
            <h1 className='f_p f_400 f_size_50 w_color l_height50 mb_20'>
              <span dangerouslySetInnerHTML={{ __html: title }} />
            </h1>
          </Reveal>
          <Reveal effect='fadeIn'>
            <p
              className='f_400 w_color f_size_16 l_height26'
              dangerouslySetInnerHTML={{ __html: description }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
};
export default Breadcrumb;
