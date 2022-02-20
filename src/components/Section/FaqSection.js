import React from 'react';
import { Accordion, Card, useAccordionButton } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import { FAQ_DATA } from './FaqData';

function CustomToggle({ children, eventKey, handleClick, active }) {
  const decoratedOnClick = useAccordionButton(eventKey, () => {
    handleClick();
  });

  return (
    <h5 className='mb-0'>
      <div className='btn btn-link' onClick={decoratedOnClick}>
        <span className={active !== eventKey ? 'collapsed' : ''}>
          {children}
        </span>
        {active === eventKey ? (
          <i className='ti-minus'></i>
        ) : (
          <i className='ti-plus'></i>
        )}
      </div>
    </h5>
  );
}

const FaqSection = () => {
  const [activeKey, setActiveKey] = React.useState(0);

  return (
    <section className='faq_area sec_pad'>
      <div className='container'>
        <div className='row'>
          <div className='col-lg-12'>
            <div className='tab-content faq_content' id='myTabContent'>
              <div
                className='tab-pane fade show active'
                id='purchas'
                role='tabpanel'
                aria-labelledby='purchas-tab'
              >
                <h3 className='f_p f_size_30 f_500 text-orange mb-5 text-center'>
                  Vous trouverez ci-dessous les réponses aux questions les plus
                  fréquentes
                </h3>

                <Accordion defaultActiveKey={0} activeKey={activeKey}>
                  {FAQ_DATA.map((item, index) => {
                    return (
                      <Card className='card' key={index}>
                        <Card.Header className='card-header'>
                          <CustomToggle
                            active={activeKey}
                            eventKey={item.index}
                            handleClick={() => {
                              if (activeKey === index) {
                                setActiveKey(null);
                              } else {
                                setActiveKey(index);
                              }
                            }}
                          >
                            {item.title}
                          </CustomToggle>
                        </Card.Header>

                        <Accordion.Collapse eventKey={item.index}>
                          <Card.Body className='card-body'>
                            {item.content}
                          </Card.Body>
                        </Accordion.Collapse>
                      </Card>
                    );
                  })}
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default FaqSection;
