import { connect } from 'react-redux'

import AccountList from '@/components/Directory/AccountList'
import {
  mapStateToProps,
  mapDispatchToProps,
} from '@/stores/directory/mapToProps'

export default connect(mapStateToProps, mapDispatchToProps)(AccountList)
