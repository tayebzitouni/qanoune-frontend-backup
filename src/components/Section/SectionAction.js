import React, { Component } from 'react';
import { Link } from 'react-router-dom';

class SectionAction extends Component {
  render() {
    return (
      <section className='h_action_promo_area'>
        <div
          className='overlay_bg'
          style={{
            backgroundImage:
              'url(' + require('src/img/home-background.png') + ')'
          }}
        ></div>
        <div className='container'>
          <div className='row align-items-center'>
            <div className='col-md-8'>
              <div className='h_promo_content'>
                <h2>
                  Vous êtes un <b>professionnel</b> du <b>droit</b> et du{' '}
                  <b>chiffre</b> ?
                </h2>
                <p>
                  {' '}
                  <span className='text-orange'>*</span>Demandez l'accès à votre
                  compte dès maintenant. C’est gratuit !{' '}
                </p>
              </div>
            </div>
            <div className='col-md-4 text-right'>
              <Link to='/Signup' className='hosting_btn btn_hover'>
                Rejoindre
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }
}
export default SectionAction;
