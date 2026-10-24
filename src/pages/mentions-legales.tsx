import LegalDocumentPage from '@/components/Legal/LegalDocumentPage'
import { legalServerProps } from '@/components/Legal/server'

/** Served from the legal_document table: the team edits it in /admin/pages-legales. */
export const getServerSideProps = legalServerProps('mentions-legales')

export default LegalDocumentPage
