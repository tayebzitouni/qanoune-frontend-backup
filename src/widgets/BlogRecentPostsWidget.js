import { connect } from 'react-redux'

import BlogRecentPosts from '@/components/Blog/BlogRecentPosts'
import { mapStateToProps, mapDispatchToProps } from '@/stores/blog/mapToProps'

export default connect(mapStateToProps, mapDispatchToProps)(BlogRecentPosts)
