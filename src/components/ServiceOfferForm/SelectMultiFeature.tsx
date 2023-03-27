import { Field, Form, Formik } from 'formik'

import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { capitalise, groupBy } from '@/utils'


type Props = {
  plan: Product
  back: () => void
  limit?: number
  request: ProductRequest 
  updateRequest: (p: Partial<ProductRequest>) => void
}
const SelectMultiFeature = ({
  plan,
  back,
  request,
  updateRequest,
  limit,
}: Props) => {
  const features = groupBy(plan.features, (p) => p.category)
  const { job, client,  } = request
  const {meta} = job
  const isDisabled = (vals: Record<string, string>, slug: string): boolean => {
    const selected = Object.entries(vals)
      .filter(([k, v]) => v)
      .map(([k, v]) => k)
    return limit && selected.length >= limit && !selected.includes(slug)
  }

  return (
    <div>
      <h4>{plan.displayName}</h4>
      <p>{plan.description}</p>
      <p>Veuillez cocher les options qui vous interessent.</p>
      <Formik
        initialValues={{ ...meta }}
        onSubmit={(meta) => {
          updateRequest({client: request.client, job: {...request.job, meta, productId: plan.id} })
        }}
      >
        {({ values }) => (
          <Form>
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
                          type='checkbox'
                          name={feature.slug}
                          disabled={isDisabled(values, feature.slug)}
                        />
                        <span className='checkmark' />
                      </label>
                    ))}
                  </ul>
                </div>
              )
            })}
            <div className='text-right'>
              <button onClick={back} className='btn btn_default'>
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
