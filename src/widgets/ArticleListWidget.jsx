import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/blog/mapToProps'
import ArticleList from 'src/components/Blog/ArticleList'
export default connect(mapStateToProps, mapDispatchToProps)(ArticleList)
