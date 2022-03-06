import { connect } from 'react-redux'
import {
  mapStateToProps,
  mapDispatchToProps,
} from 'src/stores/directory/mapToProps'
import SearchBar from 'src/components/Directory/SearchBar'
export default connect(mapStateToProps, mapDispatchToProps)(SearchBar)
