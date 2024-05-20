import { Field, Form, Formik } from 'formik'
import React from 'react'

import { JobRequest, ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { capitalise, groupBy } from '@/utils'

type Props = {
  plan: Product
  next: () => void
  back: () => void
  limit?: number
  request: ProductRequest
  updateRequest: (p: Partial<ProductRequest>) => void
}
const SelectMultiFeature = ({
  plan,
  back,
  next,
  request,
  updateRequest,
  limit,
}: Props) => {
  const { job } = request

  const { meta } = job
  const features = groupBy(plan.features, (p) => p.category)
  const isDisabled = (vals: Record<string, string>, id: string): boolean => {
    const selected = Object.entries(vals)
      .filter(([k_, v]) => v)
      .map(([k, v_]) => k)
    return limit && selected.length >= limit && !selected.includes(id)
  }

  const handleSubmit = (meta: JobRequest['meta']) => {
    updateRequest({
      client: request.client,
      job: { ...request.job, meta, productId: plan.id },
      payment: { ...request.payment, amount: plan.price },
    })
    next()
  }

  return (
    <div>
      <h4>
        {plan.displayName} - {plan.price} €
      </h4>
      <p>{plan.description}</p>
      <Formik initialValues={{ ...meta }} onSubmit={handleSubmit}>
        {({ values }) => (
          <Form>
            {features.length && (
              <p>Veuillez cocher les options qui vous intéressent.</p>
            )}
            {Object.entries(features).map(([category, features], idx) => {
              return (
                <div key={idx}>
                  {category && <h6> {capitalise(category)} </h6>}
                  <ul className='list-unstyled p_list'>
                    {features.map((feature) => (
                      <label className='checkbox-container' key={feature.id}>
                        {feature.displayName}
                        <Field
                          type='checkbox'
                          name={feature.id}
                          disabled={isDisabled(values, feature.id)}
                        />
                        <span className='checkmark' />
                      </label>
                    ))}
                  </ul>
                </div>
              )
            })}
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
export default SelectMultiFeature
