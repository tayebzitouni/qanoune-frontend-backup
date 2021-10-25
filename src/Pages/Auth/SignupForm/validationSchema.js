import * as Yup from 'yup';

export default Yup.object().shape({
  firstName: Yup.string().required('Ce champ est requis'),
  lastName: Yup.string().required('Ce champ est requis'),
  profession: Yup.string().required('Ce champ est requis'),
  countryCode: Yup.string().required('Ce champ est requis'),
  regionCode: Yup.string().required('Ce champ est requis'),
  phoneNumber: Yup.string()
    .required('Ce champ est requis')
    .min(3),
  street: Yup.string()
    .required('Ce champ est requis')
    .min(3),
  acceptTerms: Yup.bool().oneOf(
    [true],
    'Accept Terms & Conditions is required'
  ),
  planId: Yup.string()
    .required('Ce champ est requis')
    .uuid('Ce champ est requis.'),

  email: Yup.string()
    .email('E-mail invalide')
    .required('Ce champ est requis'),

  // cardPro: Yup.mixed().required('Ce champ est requis'),
  // cardId: Yup.mixed().required('Ce champ est requis')
});
