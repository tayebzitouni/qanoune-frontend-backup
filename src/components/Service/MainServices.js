import React from 'react';

import PriceList from 'src/components/Pricing/PriceList';
import Features from 'src/components/Features/Features';

const MainServiceSection = ({ clientPlans }) => {
  return (
    <>
      <Features />
      <section className='sec_pad blue_background2'>
        <div className='price_content price_content_two mt-20'>
          <div className='hosting_title text-center'>
            <h2 className={`f_p f_size_30 l_height50 f_400`}>
              Abonnements <b>Qanoune</b>
            </h2>
          </div>
          <PriceList clientPlans={clientPlans} />
        </div>
        <div className='price_content price_content_two mt-20 display-none'>
          <div className='row m-5'>
            <div className='col-12'>
              <ol className='timeline_ol'>
                <li>
                  <p className='diplome'>
                    Nous vous expliquons comment ça Marche
                  </p>
                  <span className='point'></span>
                </li>
                <li>
                  <p className='diplome'>
                    Vos forfaits abonnements sont flexibles selon vos besoins et
                    votre localisation
                  </p>
                  <span className='point'></span>
                </li>
                <li>
                  <p className='diplome'>
                    Le forfait start-up & entreprise inclut 4 options au choix
                    parmi la liste qui est proposée.
                  </p>
                  <span className='point'></span>
                </li>
                <li>
                  <p className='diplome'>
                    Votre tarif abonnement est valable 1 an.
                  </p>
                  <span className='point'></span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
export default MainServiceSection;
