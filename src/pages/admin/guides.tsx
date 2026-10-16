import React from 'react'

import {
  ARTICLE_FIELDS,
  articleExtras,
  articleStatusBody,
  describeArticle,
} from '@/components/Admin/articles'
import ContentAdmin from '@/components/Admin/ContentAdmin'

const Page = () => (
  <ContentAdmin
    title='Guides'
    heroTitle='Guides LawAssis'
    heroSubtitle='Relisez les articles des cabinets, rédigez, publiez et suivez la lecture des guides.'
    noun='Guide'
    createLabel='Nouveau guide'
    endpoint='articles'
    fields={ARTICLE_FIELDS}
    describe={describeArticle}
    statusBody={articleStatusBody}
    updateExtras={articleExtras}
    hint='Un guide publié apparaît aussitôt dans les Guides du site, pour tous les visiteurs.'
  />
)

Page.getLayout = (page: React.ReactNode) => page

export default Page
