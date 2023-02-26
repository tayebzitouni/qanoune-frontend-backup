/* eslint-disable jsx-a11y/anchor-has-content */
import { Formik } from 'formik'
import React, { useState } from 'react'

import ClientInfoStep from './ClientInfoStep'
import CheckoutForm from './Payment'
import PlanInfoStep from './PlanInfoStep'
import PriceStep from './PriceStep'
import RecapStep from './RecapStep'
import validationSchema from './validationSchema'

// the order is important !!
const renderStep = (
  clientPlans,
  selectedPlan,
  setSelectedPlan,
  step,
  values,
  errors,
  touched,
  handleChange,
  handleSubmit,
  handleBlur,
  planFeature,
  setPlanFeature,
  next,
  back,
  signupSuccess,
  onCreateClient,
  client,
  createClientStatus,
  onOpenModal,
  setFieldValue,
) => {
  const currentPlan = clientPlans
    ? clientPlans.find((plan) => plan.id === selectedPlan)
    : null

  if (currentPlan && currentPlan.type === 'other' && step === 2) {
    step = 3
    // next
  }

  switch (step) {
    case 1:
      return (
        <ClientInfoStep
          clientPlans={clientPlans}
          values={values}
          errors={errors}
          touched={touched}
          handleChange={handleChange}
          next={next}
          handleBlur={handleBlur}
          setSelectedPlan={setSelectedPlan}
          setPlanFeature={setPlanFeature}
          setFieldValue={setFieldValue}
        />
      )
    case 2:
      if (currentPlan && currentPlan.type === 'suits') {
        return (
          <PriceStep
            clientPlans={clientPlans}
            values={values}
            errors={errors}
            touched={touched}
            handleChange={handleChange}
            next={next}
            back={back}
            handleSubmit={handleSubmit}
            handleBlur={handleBlur}
            selectedPlan={selectedPlan}
            setPlanFeature={setPlanFeature}
            planFeature={planFeature}
          />
        )
      } else {
        return (
          <PlanInfoStep
            clientPlans={clientPlans}
            values={values}
            errors={errors}
            touched={touched}
            handleChange={handleChange}
            next={next}
            back={back}
            handleSubmit={handleSubmit}
            handleBlur={handleBlur}
            selectedPlan={selectedPlan}
            setPlanFeature={setPlanFeature}
            planFeature={planFeature}
          />
        )
      }
    case 3:
      return (
        <RecapStep
          clientPlans={clientPlans}
          values={values}
          errors={errors}
          touched={touched}
          handleChange={handleChange}
          next={next}
          back={back}
          handleSubmit={handleSubmit}
          handleBlur={handleBlur}
          signupSuccess={signupSuccess}
          planFeature={planFeature}
          onCreateClient={onCreateClient}
          client={client}
          createClientStatus={createClientStatus}
          onOpenModal={onOpenModal}
        />
      )
    case 4:
      return (
        <CheckoutForm
          clientPlans={clientPlans}
          values={values}
          errors={errors}
          touched={touched}
          handleChange={handleChange}
          next={next}
          back={back}
          handleSubmit={handleSubmit}
          handleBlur={handleBlur}
          signupSuccess={signupSuccess}
          planFeature={planFeature}
          onCreateClient={onCreateClient}
          client={client}
          createClientStatus={createClientStatus}
        />
      )
    default:
      return <div>ERROR !!</div>
  }
}

const MultiStep = ({
  clientPlans,
  client,
  createClientStatus,
  onCreateClient,
  onOpenModal,
  defaultPlan,
}) => {
  const [step, setStep] = useState(1)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const signupSuccess = false

  const [planFeature, setPlanFeature] = useState([])

  const initialValues = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: '',
    acceptTerms: false,
  }
  if (defaultPlan) {
    const match = clientPlans.find((p) => p.name === defaultPlan)
    if (match) {
      initialValues['planId'] = match.id
    }
  }

  const next = () => {
    // update state.step by adding to previous state
    setStep((step) => step + 1)
  }

  // process to previous step
  const back = () => {
    // update state.step by minus 1 from previous state
    setStep((step) => step - 1)
  }
  return (
    <>
      <Formik
        enableReinitialize
        initialValues={{ ...initialValues }}
        validationSchema={validationSchema}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleSubmit,
          handleBlur,
          setFieldValue,
        }) => (
          <>
            {renderStep(
              clientPlans,
              selectedPlan,
              setSelectedPlan,
              step,
              values,
              errors,
              touched,
              handleChange,
              handleSubmit,
              handleBlur,
              planFeature,
              setPlanFeature,
              next,
              back,
              signupSuccess,
              onCreateClient,
              client,
              createClientStatus,
              onOpenModal,
              setFieldValue,
            )}
          </>
        )}
      </Formik>
    </>
  )
}
export default MultiStep
