import * as Yup from 'yup';

export default Yup.object().shape({
  firstName: Yup.string().required('Ce champ est requis'),
  lastName: Yup.string().required('Ce champ est requis'),
  email: Yup.string()
    .email('E-mail invalide')
    .required('Ce champ est requis'),
  message: Yup.string()
    .required('Ce champ est requis')
    .min(2)
});
