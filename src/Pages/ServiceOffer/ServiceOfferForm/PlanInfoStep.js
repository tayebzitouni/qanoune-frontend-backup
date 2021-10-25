import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const PlanInfoStep = props => {
  const {
    clientPlans,
    selectedPlan,
    planFeature,
    setPlanFeature,
    values,
    errors,
    handleChange,
    next,
    back
  } = props;

  const currentPlan = clientPlans
    ? clientPlans.find(plan => plan.id === selectedPlan)
    : null;

  const [limitSelect, setLimitSelect] = useState(3);
  const [firstVisit, setFirstVisit] = useState(1);
  const [subtitle, setSubtitle] = useState('');
  const [title, setTitle] = useState('');

  const nextToRecap = () => {
    values.planFeature = planFeature;
    if (
      currentPlan && (
        currentPlan.name === 'e-consultation' ||
          currentPlan.type === 'e-consult'
      ) &&
      values.planFeature.length
    ) {
      values.price = values.planFeature[0].price;
    }
    if (values.planFeature.length <= 0) {
      errors.planFeatures = 'required'
      alert('Veuillez choisir au moins une option');
    } else {
      delete errors.planFeatures;
      next();
    }
  };

  const selectCheckbox = event => {
    // console.log(
    //   '🚀 ~ selectCheckbox ~ event.target.checked',
    //   event.target.checked
    // );

    if (!event.target.checked) {
      planFeature.splice(
        planFeature.findIndex(item => {
          return item.id === event.target.value;
        }),
        1
      );

      setPlanFeature([...planFeature]);
    } else {
      if (planFeature.length >= limitSelect) {
        event.target.checked = false;
      } else {
        setPlanFeature([
          ...planFeature,
          {
            id: event.target.value,
            name: event.currentTarget.dataset.name,
            displayName: event.currentTarget.dataset.displayname,
            price: event.currentTarget.dataset.price
          }
        ]);
      }
    }
  };

  console.log('======> currentPlan', currentPlan);
  // console.log('======> planFeature', planFeature);
  // console.log('======> planFeature.length', planFeature.length);

  useEffect(() => {
    // in case of e-consultation plan than limit the checkbox select to 1
    if (
      currentPlan && 
      currentPlan.name === 'e-consultation' &&
      currentPlan.type === 'e-consult'
    ) {
      setTitle('E-Consultation');
      setSubtitle(
        ` Pour réserver une consultation, Veuillez choisir une seule option : `
      );
      setLimitSelect(1);
    } else if (
      currentPlan &&
      currentPlan.name === 'e-orientation' &&
      currentPlan.type === 'e-consult'
    ) {
      setTitle('E-Orientation');
      setSubtitle(
        ` Pour réserver une e-orientation, Veuillez choisir une seule option : `
      );
      setLimitSelect(1);
    } else {
      setTitle(currentPlan.displayName);
      setSubtitle(
        ` Dix e-consult d’accompagnement de 30 mn, dans vos recherches à propos des thématiques suivantes. Veuillez cocher celles qui vous intéressent. `
      );
    }
    if (firstVisit === 1) {
      setFirstVisit(2);
      setPlanFeature([]);
    }
  }, [limitSelect, firstVisit]);

  return (
    <>
      <div className="row">
        <div className="col-lg-12">
          <h4>{title}</h4>
          <p>{subtitle}</p>
        </div>
        <div className="col-lg-12">
          {currentPlan
            ? currentPlan.planGroups.map((group, index) => {
                return (
                  <div key={group.id}>
                    <h6> {group.displayName} </h6>
                    {group
                      ? group.planFeatures.map((feature, index) => {
                          return (
                            <label
                              className="checkbox-container"
                              key={feature.id}
                            >
                              {feature.displayName}{' '}
                              {feature.price ? ` (${feature.price} €)` : ''}
                              <input
                                type="checkbox"
                                name="planFeature"
                                data-price={feature.price}
                                data-name={feature.name}
                                data-displayname={feature.displayName}
                                value={feature.id}
                                // disabled={checkDisabled}
                                onClick={event => {
                                  selectCheckbox(event);
                                }}
                              />
                              <span className="checkmark" />
                            </label>
                          );
                        })
                      : ''}
                  </div>
                );
              })
            : ''}
        </div>
      </div>
      <div className="text-right">
        <button onClick={back} className="btn btn_default">
          Retour
        </button>
        <button onClick={() => nextToRecap()} className="btn_blue btn_three">
          Prévisualiser ma demande
        </button>
      </div>
    </>
  );
};

export default PlanInfoStep;
