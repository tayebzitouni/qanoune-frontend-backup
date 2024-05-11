import React, { FC } from 'react';
import { Fade } from 'react-awesome-reveal';

interface BreadcrumbProps {
  title: string;
  description?: string;
  breadcrumbClass?: string;
}

const Breadcrumb: FC<BreadcrumbProps> = ({ title, description, breadcrumbClass }) => {
  return (
    <section className={`${breadcrumbClass}`}>
      <div className='container'>
        <div className='breadcrumb_content text-center'>
          <Fade direction='up'>
            <h1 className='f_p f_400 f_size_50 w_color l_height50 mb_20'>
              <span dangerouslySetInnerHTML={{ __html: title }} />
            </h1>
          </Fade>
          <Fade>
            <p
              className='f_400 w_color f_size_16 l_height26'
              dangerouslySetInnerHTML={{ __html: description }}
            />
          </Fade>
        </div>
      </div>
    </section>
  );
};

export default Breadcrumb;
