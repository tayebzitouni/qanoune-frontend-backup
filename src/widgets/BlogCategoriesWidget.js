import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import BlogCategories from 'src/components/Blog/BlogCategories'
export default connect(mapStateToProps, mapDispatchToProps)(BlogCategories)
