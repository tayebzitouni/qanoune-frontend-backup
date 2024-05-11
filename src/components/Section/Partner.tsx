import React, { Component } from 'react';

interface PartnerProps {
  pClass: string;
}

class Partner extends Component<PartnerProps> {
  render() {
    const { pClass } = this.props;
    return (
      <section className='bg_white'>
        <div className='container'>
          <div className={`partners_section text-center ${pClass}`}>
            <div className='hosting_title'>
              <h2 className={`f_p f_size_30 l_height50 f_400`}>
                {' '}
                Partenaires <b>Qanoune</b>
              </h2>
            </div>
            <div className='row partners_info'>
              <div className='logo_item wow fadeInLeft' data-wow-delay='0.1s'>
                <a href='.#'>
                  <img
                    src={'/img/partners/partner1.png'}
                    alt='qanoune partenaire'
                  />
                </a>
              </div>
              <div className='logo_item wow fadeInLeft' data-wow-delay='0.2s'>
                <a href='.#'>
                  <img
                    src={'/img/partners/partner2.png'}
                    alt='qanoune partenaire'
                  />
                </a>
              </div>
              <div className='logo_item wow fadeInLeft' data-wow-delay='0.4s'>
                <a href='.#'>
                  <img
                    src={'/img/partners/partner4.png'}
                    alt='qanoune partenaire'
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
