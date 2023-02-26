import { connect } from 'react-redux'

import Account from '@/components/Directory/Account'
import {
  mapStateToProps,
  mapDispatchToProps,
} from '@/stores/directory/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(Account)
