import Link from 'next/link'
import React, { Component } from 'react'

class SectionPresentation extends Component {
  render() {
    return (
      <section className='h_action_promo_area mt-5' id='presentation_section'>
        <div
          className='overlay_bg'
          style={{
            backgroundImage: 'url(/img/presentation.png)',
          }}
        ></div>
        <div className='container'>
          <div className='row align-items-center'>
            <div className='col-md-12 text-center'>
              <div className='h_promo_content text-white '>
                <h2>Pourquoi Qanoune?</h2>
                <p className='mt-4'>
                  Une
                  <b>
                    &nbsp; LegalTech{' '}
                    <span className='text-orange'>100% digitale</span>
                  </b>
                </p>
                <hr />
                <div className='text-left f_size_20 l_height45 mt-4 mb-3'>
                  <div>
                    <b className='text-orange f_500'>Un accès</b> à des
                    prestations juridiques et comptables de &nbsp;
                    <span className='text-orange'>qualité.</span>
                  </div>
                  <hr />

                  <div>
                    <b className='text-orange f_500'>Une assistance</b> et un
                    accompagnement <span className='text-orange'>360</span>,
                    sans vous déplacer.
                  </div>
                  <hr />
                  <div>
                    <b className='text-orange f_500'>Une orientation</b> et mise
                    en relation vers le professionnel du droit ou du chiffre
                    le&nbsp;
                    <span className='text-orange'>mieux</span> adapté.
                  </div>
                </div>
                <div className='text-center'>
                  {/* Said "nos e-services" but went to the order form. */}
                  <Link href='/service'>
                    <a className='btn_three btn_orange'>
                      Consulter nos e-services
                    </a>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }
}
export default SectionPresentation
