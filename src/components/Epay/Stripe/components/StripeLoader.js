import React, { useState, useEffect } from 'react';
import { Grid, CircularProgress } from '@material-ui/core';
import { createStyles } from '@material-ui/core/styles';

import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

import EpaymentApi from '../services';

// Make sure to call `loadStripe` outside of a component’s render to avoid
// recreating the `Stripe` object on every render.
let stripePromise = undefined;

const fetchPublicKey = async () => {
  const { STRIPE_PUBLIC_KEY } = await EpaymentApi.getPublicKey();
  return STRIPE_PUBLIC_KEY;
};

const useStyles = createStyles(theme => ({
  root: {
    flexGrow: 1,
    flex: 1,
    position: 'relative'
  }
}));

function StripeLoader(props) {
  const classes = useStyles();

  const [publickey, setPublickey] = useState(undefined);

  useEffect(() => {
    const init = async () => {
      const publickey = await fetchPublicKey();

      if (publickey) {
        stripePromise = loadStripe(publickey);
        setPublickey(publickey);
      }
      return false;
    };
    init();
  }, [publickey]);

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function tick() {
      // reset when reaching 100%
      setProgress(oldProgress => (oldProgress >= 100 ? 0 : oldProgress + 1));
    }

    const timer = setInterval(tick, 20);
    return () => {
      clearInterval(timer);
    };
  }, []);

  return (
    <div style={classes.root}>
      {publickey ? (
        <Elements stripe={stripePromise}>{props.children}</Elements>
      ) : (
        <CircularProgress
          variant="determinate"
          value={progress}
          color="primary"
        />
      )}
    </div>
  );
}

export default StripeLoader;
