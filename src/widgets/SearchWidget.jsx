import { connect } from 'react-redux'

import SearchBar from '@/components/Directory/SearchBar'
import {
  mapStateToProps,
  mapDispatchToProps,
} from '@/stores/directory/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(SearchBar)
