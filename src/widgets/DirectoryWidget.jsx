import { connect } from 'react-redux'

import Directory from '@/stores/directory'
import {
  mapStateToProps,
  mapDispatchToProps,
} from '@/stores/directory/mapToProps'

export default connect(mapStateToProps, mapDispatchToProps)(Directory)
