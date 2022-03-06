import { connect } from 'react-redux'
import {
  mapStateToProps,
  mapDispatchToProps,
} from 'src/stores/directory/mapToProps'
import Account from 'src/components/Directory/Account'
export default connect(mapStateToProps, mapDispatchToProps)(Account)
