import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import HomeBlogSection from 'src/components/Blog/HomeBlogSection'

export default connect(mapStateToProps, mapDispatchToProps)(HomeBlogSection)
