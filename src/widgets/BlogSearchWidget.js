import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import BlogSearch from 'src/components/Blog/BlogSearch'
export default connect(mapStateToProps, mapDispatchToProps)(BlogSearch)
