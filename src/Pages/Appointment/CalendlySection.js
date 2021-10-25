import React from 'react';
import SeoTitle from 'src/components/Title/SeoTitle';
import Fade from 'react-reveal/Fade';
import { InlineWidget } from 'react-calendly';
import { openPopupWidget, CalendlyEventListener } from 'react-calendly';

const CalendlySection = () => {


  const onEventScheduled = (event) => {
    console.log('========>event', event);
    console.log('========>event.data', event.data);
  };

  const calendlyUrl = "https://calendly.com/mehdi-all/15min"
  const handleClick = () =>
    openPopupWidget({
      url: 'https://calendly.com/mehdi-all/15min',
      utm: {
        utmCampaign: 'Spring Sale 2019',
        utmContent: 'Shoe and Shirts',
        utmMedium: 'Ad',
        utmSource: 'Facebook',
        utmTerm: 'Spring'
      },
      prefill: {
        email: 'test@test.com',
        firstName: 'Jon',
        lastName: 'Snow',
        name: 'Jon Snow',
        customAnswers: {
          a1: 'a1',
          a2: 'a2',
          a3: 'a3',
          a4: 'a4',
          a5: 'a5',
          a6: 'a6',
          a7: 'a7',
          a8: 'a8',
          a9: 'a9',
          a10: 'a10'
        }
      },
      pageSettings: {
        backgroundColor: 'ffffff',
        hideEventTypeDetails: false,
        hideLandingPageDetails: false,
        primaryColor: '00a2ff',
        textColor: '4d5055'
      }
    });

  return (
    <React.Fragment>
      <section className="seo_service_area sec_pad">
        <div className="container">
          <SeoTitle
            Title="Calendly"
            TitleP="The full monty burke posh excuse my French Richard cheeky bobby spiffing crikey Why gormless, pear shaped.!"
          />
          <div className="row seo_service_info">
            <div className="col-lg-12 text-center mt_40">
              <button
                onClick={handleClick}
                className="seo_btn seo_btn_one btn_hover"
              >
               Calendly
              </button>

              {/* <CalendlyEventListener onEventScheduled={(e) => onEventScheduled(e)}> 
                <InlineWidget url="https://calendly.com/mehdi-all/15min" />
              </CalendlyEventListener> */}
              <CalendlyEventListener onEventScheduled={e => onEventScheduled(e)} />
            </div>
          </div>
        </div>
      </section>
    </React.Fragment>
  );
};

export default CalendlySection;
