import Link from 'next/link';
import React from 'react';
import { FaArrowRight } from 'react-icons/fa';


interface FeaturesGroupProps {
  rowClass: string;
  image: string;
  title: string;
  btnTitle: string;
  redirectUrl: string;
  description: string;
  children: React.ReactNode;
}

const FeaturesGroup: React.FC<FeaturesGroupProps> = ({
  rowClass,
  image,
  title,
  btnTitle,
  redirectUrl,
  description,
  children,
}) => {
  const redirectLink = redirectUrl.includes('http') ? (
    <a href={redirectUrl} className='mt_30 btn_blue btn_three'>
      {btnTitle} <FaArrowRight />
    </a>
  ) : (
    <Link href={redirectUrl}>
      <a className='mt_30 btn_blue btn_three'>
        {btnTitle} <FaArrowRight />
      </a>
    </Link>
  );

  return (
    <div className={`agency_featured_item ${rowClass}`}>
      <div className='col-lg-5 text-center align_vert_center'>
        <div className='agency_featured_img '>
          <img src={`/img/service/${image}`} width='320' height='310' alt={title} />
        </div>
      </div>
      <div className='col-lg-7'>
        <div className={`agency_featured_content`}>
          <h3 dangerouslySetInnerHTML={{ __html: title }} />
          <p className='desc' dangerouslySetInnerHTML={{ __html: description }} />
          <ul className='ul_none_decore ul_lineHeight'>{children}</ul>
          {redirectLink}
        </div>
      </div>
    </div>
  );
};

export default FeaturesGroup;
