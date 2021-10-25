import React, {Component} from 'react';
import Reveal from 'react-reveal/Reveal';
import { Link } from 'react-router-dom';
class Featuresitems extends Component{
    render(){
        var {
          rowClass,
          image,
          title,
          descriptions,
          list,
          btnTitle,
          aClass,
          redirectUrl
        } = this.props;
        return (
          <div className={`agency_featured_item ${rowClass} `}>
            <div className="col-lg-5 text-center align_vert_center">
              <Reveal effect="fadeInLeft">
                <div className="agency_featured_img ">
                  <img src={require('src/img/service/' + image)} alt="" />
                </div>
              </Reveal>
            </div>
            <div className="col-lg-7">
              <div
                className={`agency_featured_content wow fadeInLeft ${aClass}`}
                data-wow-delay="0.6s"
              >
                <Reveal effect="fadeInRight">
                  <h3 dangerouslySetInnerHTML={{ __html: title }} />
                  <p
                    className="desc"
                    dangerouslySetInnerHTML={{ __html: descriptions }}
                  />
                  {redirectUrl.includes('http') ? (
                    <a
                      href={redirectUrl}
                      className="mt_30 btn_blue btn_three"
                    >
                      {btnTitle} <i className="ti-arrow-right"></i>
                    </a>
                  ) : (
                    <Link to={redirectUrl} className="mt_30 btn_blue btn_three">
                      {btnTitle} <i className="ti-arrow-right"></i>
                    </Link>
                  )}
                </Reveal>
              </div>
            </div>
          </div>
        );
    }
}

export default Featuresitems;