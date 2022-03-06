import { connect } from 'react-redux'
import {
  mapStateToProps,
  mapDispatchToProps,
} from 'src/stores/directory/mapToProps'
import Directory from 'src/stores/directory'

export default connect(mapStateToProps, mapDispatchToProps)(Directory)
