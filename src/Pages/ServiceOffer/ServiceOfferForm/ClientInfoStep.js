import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/high-res.css';

const ClientInfoStep = props => {
  const {
    clientPlans,
    selectedPlan,
    setSelectedPlan,
    setPlanFeature,
    values,
    next,
    handleChange,
    handleBlur,
    errors,
    defaultPlan,
    touched,
    setFieldValue
  } = props;

  // const selectedPlanFromDefault = clientPlans
  //   ? clientPlans.find(plan => {
  //       if (
  //         (defaultPlan === 'e-consultation' &&
  //           plan.name === 'e-consultation') ||
  //         (defaultPlan === 'e-orientation' && plan.name === 'e-orientation') ||
  //         (defaultPlan &&
  //           defaultPlan.includes('particulier') &&
  //           plan.name.includes('particulier'))
  //       ) {
  //         return true;
  //       }
  //     })
  //   : null;

  // if (selectedPlanFromDefault) {
  //   values.planId = selectedPlanFromDefault.id;
  // }

  const [currentPlan, setCurrentPlan] = useState(null);
  useEffect(() => {
    // if (values.planId) {
    //   setIsDisabled(false);
    // }
    const getCurrentPlan = clientPlans
      ? clientPlans.find(plan => plan.id === values.planId)
      : null;

    if (getCurrentPlan) {
      values.price = getCurrentPlan.price;
      values.plan = getCurrentPlan;
    }

    setCurrentPlan(getCurrentPlan);
  }, [values]);

  const validateNext = () => {
    if (Object.keys(errors).length > 0 || !values.planId) {
      alert('veuillez remplir tous les champs obligatoire !');
    } else {
      next();
    }
  };

  return (
    <>
      <div className="row">
        <div className="col-lg-12">
          <h4>Offre de service</h4>
          <p>
            Veuillez sélectionner à travers ce formulaire le service qu’il vous
            faut
          </p>
          <div className="form-group text_box">
            <select
              className="select-css"
              name="planId"
              // onChange={e => setSelectedPlan(e.target.value)}
              onChange={e => {
                handleChange(e);
                setSelectedPlan(e.target.value);
                setPlanFeature([]);
                // setIsDisabled(false);
              }}
              // onChange={handleChange}
              onBlur={handleBlur}
              value={values.planId}
            >
              <option value="">Sélectionnez la prestation souhaitée*</option>
              {clientPlans && clientPlans.length
                ? clientPlans.map(plan =>
                    plan.isPublished ? (
                      <option value={plan.id} key={plan.id}>
                        {plan.displayName}
                        {' - '}
                        {plan.name === 'e-consultation'
                          ? 'à partir de 29 EUR'
                          : plan.name === 'plan-suits'
                          ? 'sur devis'
                          : plan.price
                          ? `${plan.price} ${plan.currency}`
                          : 'gratuite'}
                      </option>
                    ) : (
                      ''
                    )
                  )
                : ''}
            </select>
            {errors.planId ? (
              <div className="error_msg_input">{errors.planId}</div>
            ) : null}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="form-group text_box">
            <input
              type="text"
              id="firstName"
              name="firstName"
              placeholder="Prénom"
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.firstName}
            />
            {errors.firstName ? (
              <div className="error_msg_input">{errors.firstName}</div>
            ) : null}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="form-group text_box">
            <input
              type="text"
              id="lastName"
              name="lastName"
              placeholder="Nom"
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.lastName}
            />
            {errors.lastName ? (
              <div className="error_msg_input">{errors.lastName}</div>
            ) : null}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="form-group text_box">
            <input
              type="text"
              name="email"
              id="email"
              placeholder="Email"
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.email}
            />
            {errors.email ? (
              <div className="error_msg_input">{errors.email}</div>
            ) : null}
          </div>
        </div>
        <div className="col-lg-6">
          <PhoneInput
            className="form-control"
            // country={'dz'}
            name="phone"
            placeholder="Téléphone"
            inputProps={{
              name: 'phone'
            }}
            name="phone"
            preferredCountries={['dz', 'fr', 'tn', 'ma']}
            // onChange={handleChange}
            onChange={phone => setFieldValue('phone', phone)}
            onBlur={handleBlur}
            value={values.phone}
          />
          {errors.phone ? (
            <div className="error_msg_input">{errors.phone}</div>
          ) : null}
        </div>

        {currentPlan &&
        (currentPlan.name === 'laide-juridictionnelle' ||
          currentPlan.type === 'e-consult') ? (
          <div className="col-lg-12">
            <div className="form-group text_box">
              <p>
                Votre question (1000 caractères, soit environ 10 lignes maximum){' '}
              </p>
              <textarea
                className="message"
                name="message"
                id="message"
                cols="30"
                rows="10"
                placeholder="Votre Question..."
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.message}
              ></textarea>
              {errors.message ? (
                <div className="error_msg_input">{errors.message}</div>
              ) : null}
            </div>
          </div>
        ) : (
          ''
        )}

        <div className="col-md-12 col-sm-12 form-group text_box">
          <div className=" remember">
            <label className="checkbox">
              <input
                type="checkbox"
                name="acceptTerms"
                className="checkmark"
                // onChange={e =>
                //   setFieldValue('agreed', e.target.value)
                // }
                onChange={handleChange}
                onBlur={handleBlur}
                checked={values.acceptTerms}
              />
              <span className="checkmark"></span>
              <span className="label_text">
                {' '}
                J'accepte{' '}
                <Link to="Conditions"> conditions d'utilisation </Link> et
                <Link to="Terms"> la charte professionnelle </Link>
              </span>
              {errors.acceptTerms ? (
                <div className="error_msg_input">{errors.acceptTerms}</div>
              ) : null}
            </label>
          </div>
        </div>
      </div>
      <div className="text-right">
        <button
          onClick={validateNext}
          className="btn_blue btn_three"
          // disabled={isDisabled}
        >
          Continuer
        </button>
      </div>
    </>
  );
};

export default ClientInfoStep;
