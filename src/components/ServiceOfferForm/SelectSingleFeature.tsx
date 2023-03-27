import { Field, Form, Formik } from 'formik'

import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'
import { capitalise, groupBy } from '@/utils'

type Props = {
  plan: Product
  back: () => void
  request: ProductRequest
  updateRequest: (p: Partial<ProductRequest>) => void
}
const SelectSingleFeature = ({ plan, back, request, updateRequest }: Props) => {
  const features = groupBy(plan.features, (p) => p.category)
  return (
    <div>
      <h4>{plan.displayName}</h4>
      <p>{plan.description}</p>
      <p>Veuillez cocher l&apos;option qui vous intéresse.</p>
      <Formik
        initialValues={{ ...request.job.meta }}
        onSubmit={(meta) => {
          let price = plan.price
          const match = plan.features.find((x) => x.slug === meta.feature)
          if (match) {
            price = match.price
          }
          updateRequest({
            client: request.client,
            job: { ...request.job, meta, productId: plan.id },
            payment: { ...request.payment, amount: price },
          })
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
                          type='radio'
                          name='feature'
                          value={feature.slug}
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
export default SelectSingleFeature
