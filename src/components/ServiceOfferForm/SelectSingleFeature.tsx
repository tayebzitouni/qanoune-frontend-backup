import { Field, Form, Formik } from 'formik'
import React from 'react'

import { JobRequest, ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { capitalise, groupBy } from '@/utils'

import { validateSingleFeature } from './validationSchema'

type Props = {
  plan: Product
  next: () => void
  back: () => void
  request: ProductRequest
  updateRequest: (p: Partial<ProductRequest>) => void
}
const SelectSingleFeature = (props: Props) => {
  const { plan, back, next, request, updateRequest } = props
  const features = groupBy(plan.features, (p) => p.category)

  const handleSubmit = (job: JobRequest) => {
    let price = plan.price
    const match = plan.features.find((x) => x.id === job.meta.feature)
    if (match) {
      price = match.price
    }
    updateRequest({
      client: request.client,
      job: { ...request.job, ...job, productId: plan.id },
      payment: { ...request.payment, amount: price },
    })
    next()
  }

  return (
    <div>
      <h4>{plan.displayName}</h4>
      <p>{plan.description}</p>
      <Formik
        initialValues={request.job}
        validationSchema={
          plan.features?.length ? validateSingleFeature : undefined
        }
        onSubmit={handleSubmit}
      >
        {({ values, errors }) => (
          <Form>
            {features.length && (
              <p>Veuillez cocher l&apos;option qui vous intéresse.</p>
            )}
            {Object.entries(features).map(([category, features], idx) => {
              return (
                <div key={idx}>
                  {category && <h6> {capitalise(category)} </h6>}
                  <ul className='list-unstyled p_list'>
                    {features.map((feature) => (
                      <label className='checkbox-container' key={feature.id}>
                        {feature.displayName}
                        {feature.price && ` (${feature.price} €)`}
                        <Field
                          type='radio'
                          name='meta.feature'
                          value={feature.id}
                        />
                        <span className='checkmark' />
                      </label>
                    ))}
                  </ul>
                </div>
              )
            })}
            {plan.expectMessage && (
              <div className='col-lg-12'>
                <div className='form-group text_box'>
                  <p>
                    Votre question (1000 caractères, soit environ 10 lignes
                    maximum)
                  </p>
                  <Field
                    as='textarea'
                    className='message'
                    name='message'
                    id='message'
                    cols={30}
                    rows={10}
                    placeholder='Votre Question...'
                    value={values.message}
                  ></Field>
                  {errors.message && (
                    <div className='error_msg_input'>{errors.message}</div>
                  )}
                </div>
              </div>
            )}
            <div className='text-right'>
              <button onClick={() => back()} className='btn btn_default'>
                Retour
              </button>
              <button type='submit' className='btn_blue btn_three'>
                Prévisualiser ma demande
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  )
}
export default SelectSingleFeature
