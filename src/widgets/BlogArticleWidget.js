import { connect } from 'react-redux'

import BlogSingle from '@/components/Blog/BlogSingle'
import { mapStateToProps, mapDispatchToProps } from '@/stores/blog/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(BlogSingle)
