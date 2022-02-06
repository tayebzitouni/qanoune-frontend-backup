import React, { useState, useEffect } from 'react';

const PriceStep = (props) => {
  const { setPlanFeature, values, errors, next, back } = props;

  const [amount, setAmount] = useState();
  const [subtitle, setSubtitle] = useState('');
  const [title, setTitle] = useState('');

  const nextToRecap = () => {
    let currentPrice = amount;
    currentPrice = parseFloat(currentPrice).toFixed(2);
    values.price = currentPrice;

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

  const onHandleAmountChange = (e) => {
    let currentAmount = e.target.value;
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
    setSubtitle(` Veuillez choisir le montant : `);

    setPlanFeature([]);
  }, []);

  return (
    <>
      <div className='row'>
        <div className='col-lg-12'>
          <h4>{title}</h4>
          <p>{subtitle}</p>
        </div>
        <div className='col-lg-12'>
          <div className='form-group text_box'>
            <input
              type='text'
              pattern='[0-9]*'
              placeholder='Montant'
              name='amount'
              defaultValue={amount}
              onChange={(e) => onHandleAmountChange(e)}
            />
          </div>
        </div>
      </div>
      <div className='text-right'>
        <button onClick={() => backToFirst()} className='btn btn_default'>
          Retour
        </button>
        <button onClick={() => nextToRecap()} className='btn_blue btn_three'>
          Prévisualiser ma demande
        </button>
      </div>
    </>
  );
};

export default PriceStep;
