import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import BlogSingle from 'src/components/Blog/BlogSingle'
export default connect(mapStateToProps, mapDispatchToProps)(BlogSingle)
