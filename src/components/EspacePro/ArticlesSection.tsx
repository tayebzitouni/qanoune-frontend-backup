import React from 'react'

import {
  ARTICLE_FIELDS,
  articleExtras,
  articleStatusBody,
  cabinetArticlePermissions,
  describeArticle,
} from '@/components/Admin/articles'
import { ContentManager } from '@/components/Admin/ContentAdmin'

/**
 * The cabinet's own articles.
 *
 * The same manager the team uses for the guides, pointed at the cabinet's own
 * list (`articles/list`). A new article goes to the team for review; once they
 * publish it, it appears in the Guides of the site at once, and the cabinet is
 * notified. While it is in review, or after a refusal, the back end refuses any
 * change by the author, so the cards say so rather than offer buttons that
 * would fail.
 */
const ArticlesSection = () => (
  <ContentManager
    noun='Article'
    createLabel='Nouvel article'
    endpoint='articles'
    listPath='articles/list'
    fields={ARTICLE_FIELDS}
    describe={describeArticle}
    statusBody={articleStatusBody}
    updateExtras={articleExtras}
    allowed={cabinetArticlePermissions}
    hint='Votre article est relu par l’équipe Qanoune avant d’apparaître dans les Guides du site.'
  />
)

export default ArticlesSection
