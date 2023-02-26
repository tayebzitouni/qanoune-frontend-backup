import { connect } from 'react-redux'

import HomeBlogSection from '@/components/Blog/HomeBlogSection'
import { mapStateToProps, mapDispatchToProps } from '@/stores/blog/mapToProps'

export default connect(mapStateToProps, mapDispatchToProps)(HomeBlogSection)
