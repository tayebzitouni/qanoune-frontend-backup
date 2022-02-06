import React, { Component } from 'react';
import { Link } from 'react-router-dom';

class SectionPresentation extends Component {
  render() {
    return (
      <section className='h_action_promo_area mt-5'>
        <div
          className='overlay_bg'
          style={{
            backgroundImage: 'url(' + require('src/img/presentation.png') + ')'
          }}
        ></div>
        <div className='container'>
          <div className='row align-items-center'>
            <div className='col-md-12 text-center'>
              <div className='h_promo_content'>
                <h2>Pourquoi Qanoune?</h2>
                <p className='mt-4'>
                  Une
                  <b>
                    {' '}
                    LegalTech <span className='text-orange'>100% digitale</span>
                  </b>
                </p>
                <ul className='text-left f_size_20 l_height45 text-white mt-4 mb-3'>
                  <li>
                    <b className='text-orange f_500'>Un accès</b> à des
                    prestations juridiques et comptables de{' '}
                    <span className='text-orange'>qualité.</span>
                  </li>
                  <li>
                    <b className='text-orange f_500'>Une assistance</b> et un
                    accompagnement dans les{' '}
                    <span className='text-orange'>besoins.</span>
                  </li>
                  <li>
                    <b className='text-orange f_500'>Une orientation</b> vers le
                    professionnel du droit le{' '}
                    <span className='text-orange'>mieux</span> adapté.
                  </li>
                </ul>
                <div className='text-center'>
                  <Link to='/ServiceOffer' className='btn_three btn_orange'>
                    Consulter nos services
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
}
export default SectionPresentation;
