import * as Yup from 'yup';

export default Yup.object().shape({
  firstName: Yup.string().required('Ce champ est requis'),
  lastName: Yup.string().required('Ce champ est requis'),
  profession: Yup.string().required('Ce champ est requis'),
  countryCode: Yup.string().required('Ce champ est requis'),
  email: Yup.string()
    .email('E-mail invalide')
    .required('Ce champ est requis'),
  phone: Yup.string()
    .required('Ce champ est requis')
    .min(5),
  object: Yup.string()
    .required('Ce champ est requis')
    .min(2),
  message: Yup.string()
    .required('Ce champ est requis')
    .min(10),
});


