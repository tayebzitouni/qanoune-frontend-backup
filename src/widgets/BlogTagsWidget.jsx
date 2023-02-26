import { connect } from 'react-redux'

import BlogTagCloud from '@/components/Blog/BlogTagCloud'
import { mapStateToProps, mapDispatchToProps } from '@/stores/blog/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(BlogTagCloud)
