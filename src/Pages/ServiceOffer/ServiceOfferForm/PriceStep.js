import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const PriceStep = props => {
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

  const [amount, setAmount] = useState()
  const [subtitle, setSubtitle] = useState('');
  const [title, setTitle] = useState('');
  
  const nextToRecap = () => {
    
    let currentPrice = amount;
    currentPrice = parseFloat(currentPrice).toFixed(2);
    console.log("🚀 ~ amount", amount)
    console.log("🚀 ~ currentPrice", currentPrice)
    values.price = currentPrice;
    console.log("🚀 ~ nextToRecap ~  values.price",  values.price)
    
    if (!amount || !values.price || values.price === 0 || values.price <= 0) {
      errors.price = 'required';
      alert('Veuillez choisir le montant');
    } else {
      delete errors.price;
      next();
    }
  };


  const backToFirst = () => {
      delete errors.price;
      back();
  };


  const onHandleAmountChange = e => {
    let currentAmount = e.target.value;
    console.log("🚀 ~ currentAmount", currentAmount)
    
    // const re = /^[0-9\b]+$/;
    // console.log("🚀 ~ re.test(e.target.value)", re.test(e.target.value))
    // if (e.target.value === '' || re.test(e.target.value)) {
    //   setAmount(e.target.value);
    // }else{
    //   return;
    // }

    if (currentAmount.length === 0 || currentAmount === 0) {
      setAmount(0);
      return;
    }
    if (!Number(currentAmount)) {
      return;
    }
    
    
    setAmount(currentAmount);
    
  };

  useEffect(() => {
    // in case of e-consultation plan than limit the checkbox select to 1
    setTitle('Plan Suits');
    setSubtitle(
      ` Veuillez choisir le montant : `
    );
     
    setPlanFeature([]);    
  }, []);

  return (
    <>
      <div className="row">
        <div className="col-lg-12">
          <h4>{title}</h4>
          <p>{subtitle}</p>
        </div>
        <div className="col-lg-12">
          <div className="form-group text_box">
            <input
              type="text"
              pattern="[0-9]*"
              placeholder="Montant"
              name="amount"
              defaultValue={amount}
              onChange={e => onHandleAmountChange(e)}
            />
          </div>
        </div>
      </div>
      <div className="text-right">
        <button onClick={() => backToFirst()} className="btn btn_default">
          Retour
        </button>
        <button onClick={() => nextToRecap()} className="btn_blue btn_three">
          Prévisualiser ma demande
        </button>
      </div>
    </>
  );
};

export default PriceStep;
