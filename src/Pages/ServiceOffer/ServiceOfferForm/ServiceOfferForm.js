import React, { useState } from 'react';
import MultiStep from './MultiStep';

const ServiceOfferForm = ({
  clientPlans,
  client,
  createClientStatus,
  onCreateClient,
  onOpenModal,
  defaultPlan
}) => {
  return (
    <section className='contact_info_area sec_pad'>
      <div className='container'>
        <div className='row justify-content-center'>
          <div className='contact_form col-lg-offset-2 col-lg-8 '>
            <MultiStep
              clientPlans={clientPlans}
              onCreateClient={onCreateClient}
              client={client}
              createClientStatus={createClientStatus}
              onOpenModal={onOpenModal}
              defaultPlan={defaultPlan}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceOfferForm;
