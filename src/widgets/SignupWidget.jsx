import { connect } from 'react-redux'

import SignupForm from '@/Layouts/Auth/SignupForm/SignupForm'
import { mapStateToProps, mapDispatchToProps } from '@/stores/auth/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(SignupForm)
