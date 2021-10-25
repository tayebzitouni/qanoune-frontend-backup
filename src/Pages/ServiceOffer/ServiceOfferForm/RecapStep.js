import React, { useState, useEffect } from 'react';

const RecapStep = ({
  clientPlans,
  selectedPlan,
  planFeature,
  values,
  handleChange,
  onCreateClient,
  next,
  back,
  createClientStatus,
  onOpenModal
}) => {
  console.log('----> final values :', values);

  // console.log('🚀 ======> selectedPlan', selectedPlan);

  const currentPlan = clientPlans
    ? clientPlans.find(plan => values.planId === plan.id)
    : null;
  // console.log('🚀 ====> clientPlans', clientPlans);
  // console.log('🚀 ===> currentPlan', currentPlan);
  // console.log('🚀 ===> planFeature', planFeature);
  const [lastButton, setLastButton] = useState('Valider');

  useEffect(() => {
    if (values.price === 0) {
      console.log('VALUES is ZERO !!!');
    } else if (values.price > 0) {
      setLastButton('Continuer');
      // next();
    }
    console.log('===effect====> createClientStatus', createClientStatus);
    if (createClientStatus===true) onOpenModal();
  }, [values, createClientStatus]);

  const nextToPay = () => {
    if (values.price === 0) {
      onCreateClient(values);
      console.log('===00000====> createClientStatus', createClientStatus);
      
    } else if (values.price > 0) {
      console.log('NEXT !!!');
      next();
    }
  };

  const backToFirst = () => {
    back();
  };

  return (
    <>
      <div className="row">
        <div className="col-lg-12">
          <h4>Récap</h4>
          <p>Confirmez vos informations</p>
        </div>
        <div className="col-md-6">
          <p>Nom</p>
          <h6>{values.lastName} </h6>
        </div>
        <div className="col-md-6">
          <p>Prénom</p>
          <h6> {values.firstName} </h6>
        </div>
        <div className="col-md-6">
          <p>E-mail</p>
          <h6> {values.email} </h6>
        </div>
        <div className="col-md-6">
          <p>Phone</p>
          <h6> {values.phone} </h6>
        </div>
        <div className="col-md-12">
          <p>Message</p>
          <h6>{values.message}</h6>
        </div>
        <div className="col-md-12">
          <p>Plan</p>
          <h6>{currentPlan ? currentPlan.displayName : 'null'}</h6>
        </div>
        <div className="col-md-12">
          <p>Options</p>
          <h6>
            <ul>
              {planFeature.map(option => (
                <li key={option.id}>
                  {`${option.displayName} `}
                  {option.price > 0 ? option.price : ''}{' '}
                </li>
              ))}
            </ul>
          </h6>
        </div>
        <div className="col-md-12">
          <p>Montant</p>
          <h6>{values.price} €</h6>
        </div>
      </div>

      <div className="text-right">
        <button onClick={() => backToFirst()} className="btn btn_default">
          Retour
        </button>
        <button onClick={() => nextToPay()} className="btn_blue btn_three">
          {lastButton}
        </button>
      </div>
    </>
  );
};

export default RecapStep;
