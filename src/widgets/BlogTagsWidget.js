import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import BlogTagCloud from 'src/components/Blog/BlogTagCloud'
export default connect(mapStateToProps, mapDispatchToProps)(BlogTagCloud)
