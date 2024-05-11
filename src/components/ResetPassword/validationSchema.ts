import * as Yup from 'yup'

export const validateClientInfo = Yup.object().shape({
  client: Yup.object().shape({
    firstName: Yup.string().required('Ce champ est requis'),
    lastName: Yup.string().required('Ce champ est requis'),
    email: Yup.string()
      .email('E-mail invalide')
      .required('Ce champ est requis'),
    phoneNumber: Yup.string().required('Ce champ est requis').min(3),
  }),
  job: Yup.object().shape({
    productId: Yup.string().required('Ce champ est requis'),
  }),
  acceptTerms: Yup.bool().oneOf([true], 'Accepter les CGU/CP est requis'),
})

export const validateSingleFeature = Yup.object().shape({
  message: Yup.string().optional(),
  meta: Yup.object().shape({
    feature: Yup.string().required('Ce champ est requis'),
  }),
})

export default {
  validateClientInfo,
  validateSingleFeature,
}as const;
