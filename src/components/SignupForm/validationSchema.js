import * as Yup from 'yup'

export default Yup.object().shape({
  firstName: Yup.string().required('Ce champ est requis'),
  lastName: Yup.string().required('Ce champ est requis'),
  speciality: Yup.string().required('Ce champ est requis'),
  country: Yup.string().required('Ce champ est requis'),
  city: Yup.string().required('Ce champ est requis'),
  phoneNumber: Yup.string().required('Ce champ est requis').min(3),
  // The address is completed with the rest of the profile, after the payment.
  street: Yup.string(),
  acceptCgu: Yup.bool().oneOf([true], 'Vous devez accepter les CGU'),
  acceptCgv: Yup.bool().oneOf([true], 'Vous devez accepter les CGV'),
  acceptCharter: Yup.bool().oneOf(
    [true],
    'Vous devez accepter la charte professionnelle',
  ),
  productId: Yup.string()
    .required('Ce champ est requis')
    .uuid('Ce champ est requis.'),

  email: Yup.string().email('E-mail invalide').required('Ce champ est requis'),

  password: Yup.string()
    .required('Ce champ est requis')
    .min(8, 'Au moins 8 caractères')
    .matches(/[a-zA-Z]/, 'Au moins une lettre')
    .matches(/[0-9]/, 'Au moins un chiffre'),
  confirmPassword: Yup.string()
    .required('Ce champ est requis')
    .oneOf([Yup.ref('password')], 'Les mots de passe ne correspondent pas'),
})
