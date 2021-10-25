import React from 'react';
import { useStripe } from '@stripe/react-stripe-js';

import EpaymentApi from '../services';

import StripeLoader from '../components/StripeLoader';
import CardInfosForm from '../components/CardInfosForm';

function StripePay() {
  const stripe = useStripe();

  const handleSubmit = async paymentMethod => {
    // payment order
    const order = {
      ACTION_ID: 'actionId2',
      USER_ID: '055-55-55-555',
      AMOUNT: 300,
      CURRENCY: {
        CODE: 'EUR',
        NUM: 978
      },
      CARD_ID: paymentMethod.id
    };

    const payResponse = await EpaymentApi.pay(order);

    if (payResponse && payResponse.REMOTE_STATUS_CODE === 2) {
      alert(' success ');
    }
    if (payResponse && payResponse.REMOTE_STATUS_CODE === 12) {
      const {
        paymentIntent,
        error: errorAction
      } = await stripe.handleCardAction(payResponse.CLIENT_SECRET_KEY);

      if (paymentIntent) {
        const confirmPayResponse = await EpaymentApi.confirmPay({
          PAYMENT_ORDER_ID: payResponse.PAYMENT_ORDER_ID,
          PAYMENT_ENTENT_ID: paymentIntent.id
        });

        if (confirmPayResponse && confirmPayResponse.REMOTE_STATUS_CODE === 2) {
          alert(' success ');
          return;
        }
      }
    }
  };

  return <CardInfosForm submitPaymentMethod={handleSubmit} />;
}

const WithinStripeLoader = Component => () => (
  <StripeLoader>
    <Component />
  </StripeLoader>
);

export default WithinStripeLoader(StripePay);
