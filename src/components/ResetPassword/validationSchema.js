import * as Yup from 'yup'

export default Yup.object().shape({
  newPassword: Yup.string().required('Password is required'),
  confirmPassword: Yup.string().oneOf(
    [Yup.ref('newPassword'), null],
    'Passwords must match',
  ),
})
