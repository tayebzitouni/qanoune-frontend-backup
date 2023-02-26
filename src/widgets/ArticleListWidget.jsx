import { connect } from 'react-redux'

import ArticleList from '@/components/Blog/ArticleList'
import { mapStateToProps, mapDispatchToProps } from '@/stores/blog/mapToProps'
export default connect(mapStateToProps, mapDispatchToProps)(ArticleList)
