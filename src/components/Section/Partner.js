import React, {Component} from 'react';

class Partner extends Component {
    render(){
        var {pClass,pClasst} = this.props;
        return (
          <section className="bg_white">
            <div className="container">
              <div className={`partner_logo_area_four text-center ${pClasst}`}>
                <div className="hosting_title">
                  <h2 className={`f_p f_size_30 l_height50 f_400`}>
                    {' '}
                    Partenaires <b>Qanoune</b>
                  </h2>
                </div>
                <div className="row partner_info">
                  <div
                    className="logo_item wow fadeInLeft"
                    data-wow-delay="0.1s"
                  >
                    <a href=".#">
                      <img
                        src={require('src/img/partners/partner1.png')}
                        alt="qanoune partenaire"
                      />
                    </a>
                  </div>
                  <div
                    className="logo_item wow fadeInLeft"
                    data-wow-delay="0.2s"
                  >
                    <a href=".#">
                      <img
                        src={require('src/img/partners/partner2.png')}
                        alt="qanoune partenaire"
                      />
                    </a>
                  </div>
                  {/* <div
                    className="logo_item wow fadeInLeft"
                    data-wow-delay="0.3s"
                  >
                    <a href=".#">
                      <img
                        src={require('src/img/partners/partner3.png')}
                        alt=""
                      />
                    </a>
                  </div> */}
                  <div
                    className="logo_item wow fadeInLeft"
                    data-wow-delay="0.4s"
                  >
                    <a href=".#">
                      <img
                        src={require('src/img/partners/partner4.png')}
                        alt="qanoune partenaire"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
    }
}

export default Partner;