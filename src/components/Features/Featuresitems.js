import React, { Component } from 'react'
import { Fade } from 'react-awesome-reveal'
import { FaArrowRight } from 'react-icons/fa'
import { Link } from 'react-router-dom'
class Featuresitems extends Component {
  render() {
    var {
      rowClass,
      image,
      title,
      descriptions,
      btnTitle,
      aClass,
      redirectUrl,
    } = this.props
    return (
      <div className={`agency_featured_item ${rowClass} `}>
        <div className='col-lg-5 text-center align_vert_center'>
          <Fade direction='left'>
            <div className='agency_featured_img '>
              <img src={`/img/service/${image}`} alt='' />
            </div>
          </Fade>
        </div>
        <div className='col-lg-7'>
          <div
            className={`agency_featured_content wow fadeInLeft ${aClass}`}
            data-wow-delay='0.6s'
          >
            <Fade direction='right'>
              <h3 dangerouslySetInnerHTML={{ __html: title }} />
              <p
                className='desc'
                dangerouslySetInnerHTML={{ __html: descriptions }}
              />
              {redirectUrl.includes('http') ? (
                <a href={redirectUrl} className='mt_30 btn_blue btn_three'>
                  {btnTitle} <FaArrowRight />
                </a>
              ) : (
                <Link to={redirectUrl} className='mt_30 btn_blue btn_three'>
                  {btnTitle} <FaArrowRight />
                </Link>
              )}
            </Fade>
          </div>
        </div>
      </div>
    )
  }
}

export default Featuresitems
