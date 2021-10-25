import React, { useState } from "react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";

import CardSection from "./Card";

import {
  Grid,
  Button,
  Card,
  CardContent,
  Typography,
  CardActions,
  Checkbox,
  FormControlLabel,
} from "@material-ui/core";

import { makeStyles } from "@material-ui/styles";
import Loader from "../Loader/Loader";

const useStyles = makeStyles((theme) => ({
  root: {
    "& .MuiTextField-root": {
      width: "100%",
    },
  },
  button: {
    width: "50%",
    marginTop: "2%",
  },
}));

export default function CardInfosForm(props) {
  const classes = useStyles();
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setloading] = useState(false);
  const [savePermission, setsavePermission] = useState(false);

  const { submitPaymentMethod } = props;

  const handelSavePermission = (event) => {
    setsavePermission(event.target.checked);
  };

  const handleSubmit = async (event) => {
    // We don't want to let default form submission happen here,
    // which would refresh the page.
    event.preventDefault();

    if (!stripe || !elements || loading) {
      // Stripe.js has not yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }
    setloading(true);

    // create a paymentMethod
    const result = await stripe.createToken(elements.getElement(CardElement));

    // create a paymentMethod
    const { paymentMethod, error } = await stripe.createPaymentMethod({
      type: "card",
      card: elements.getElement(CardElement),
      billing_details: {
        name: "Jenny Rosen",
      },
    });

    if (paymentMethod) {
      await submitPaymentMethod(paymentMethod, savePermission, result);
    } else if (error) console.error(error);

    setloading(false);
  };

  const enableSubmit = () => stripe && elements && !loading;

  return (
    <Grid item xs={8}>
      <form onSubmit={handleSubmit}>
        <Card className={classes.root}>
          <CardContent>
            <Typography
              gutterBottom
              variant="h6"
              component="h5"
              color="primary"
            >
              Détails de la carte
            </Typography>
            <div style={{ marginTop: "25px" }}>
              {/* <CardSection /> */}
            </div>
          </CardContent>
          <CardActions>
            <Grid
              container
              direction="column"
              justify="center"
              alignItems="center"
            >
              <Grid item xs={10}>
                <FormControlLabel
                  control={
                    <Checkbox
                      color={"primary"}
                      checked={savePermission}
                      onChange={handelSavePermission}
                      name="checkedG"
                    />
                  }
                  style={{ textAlign: "center" }}
                  label="Sauvegarder la carte "
                />
              </Grid>
              <Button
                className={classes.button}
                variant="outlined"
                color="primary"
                onClick={handleSubmit}
                disabled={!enableSubmit()}
              >
                {loading ? <Loader size={25} /> : "Submit"}
              </Button>
            </Grid>
          </CardActions>
        </Card>
      </form>
    </Grid>
  );
}
