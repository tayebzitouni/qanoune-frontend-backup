import { Field, Form, Formik } from 'formik'

import { Product } from '@/api/models/product'
import { capitalise, groupBy } from '@/utils'

import { RequestData } from './validationSchema'

type Props = {
  plan: Product
  back: () => void
  limit?: number
  request: RequestData
  handleSubmit: (p: Partial<RequestData>) => void
}
const SelectMultiFeature = ({
  plan,
  back,
  request,
  handleSubmit,
  limit,
}: Props) => {
  const features = groupBy(plan.features, (p) => p.category)

  return (
    <div>
      <h4>{plan.displayName}</h4>
      <p>{plan.description}</p>
      <p>Veuillez cocher les options qui vous interessent.</p>
      <Formik
        initialValues={{ ...request.meta }}
        onSubmit={(meta) => {
          handleSubmit({ meta })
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
                        <Field type='checkbox' name={feature.slug} />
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
