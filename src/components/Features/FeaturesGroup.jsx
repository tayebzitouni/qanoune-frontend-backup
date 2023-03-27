import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { Fade } from 'react-awesome-reveal'
import { FaArrowRight } from 'react-icons/fa'
const FeaturesGroup = ({
  rowClass,
  image,
  title,
  btnTitle,
  aClass,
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
  )
  return (
    <div className={`agency_featured_item ${rowClass} `}>
      <div className='col-lg-5 text-center align_vert_center'>
        <Fade direction='left'>
          <div className='agency_featured_img '>
            <Image src={`/img/service/${image}`} width="320" height="310" />
          </div>
        </Fade>
      </div>
      <div className='col-lg-7'>
        <div className={`agency_featured_content${aClass}`}>
          <Fade direction='right'>
            <h3 dangerouslySetInnerHTML={{ __html: title }} />
            <p
              className='desc'
              dangerouslySetInnerHTML={{ __html: description }}
            />
            <ul className='ul_none_decore ul_lineHeight'>{children}</ul>
            {redirectLink}
          </Fade>
        </div>
      </div>
    </div>
  )
}

export default FeaturesGroup
