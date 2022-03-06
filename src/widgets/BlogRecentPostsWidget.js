import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import BlogRecentPosts from 'src/components/Blog/BlogRecentPosts'

export default connect(mapStateToProps, mapDispatchToProps)(BlogRecentPosts)
