import { connect } from 'react-redux'
import {
  mapStateToProps,
  mapDispatchToProps,
} from 'src/stores/directory/mapToProps'
import AccountList from 'src/components/Directory/AccountList'

export default connect(mapStateToProps, mapDispatchToProps)(AccountList)
