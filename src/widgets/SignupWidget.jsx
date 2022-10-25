import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/auth/mapToProps'
import SignupForm from 'src/Layouts/Auth/SignupForm/SignupForm'
export default connect(mapStateToProps, mapDispatchToProps)(SignupForm)
