import * as Yup from 'yup';

export default Yup.object().shape({
  email: Yup.string()
    .email('E-mail invalide')
    .required('Ce champ est requis'),
  password: Yup.string().required('Ce champ est requis')
});
