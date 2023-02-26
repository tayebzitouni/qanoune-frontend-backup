import { connect } from 'react-redux'

import BlogCategories from '@/components/Blog/BlogCategories'
import { mapStateToProps, mapDispatchToProps } from '@/stores/blog/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(BlogCategories)
