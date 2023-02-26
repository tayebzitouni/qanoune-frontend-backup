import { connect } from 'react-redux'

import BlogSearch from '@/components/Blog/BlogSearch'
import { mapStateToProps, mapDispatchToProps } from '@/stores/blog/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(BlogSearch)
