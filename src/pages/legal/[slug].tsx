import LegalDocumentPage from '@/components/Legal/LegalDocumentPage'
import { customLegalServerProps } from '@/components/Legal/server'

/** A legal document the team added in /admin/pages-legales (the six core ones have their own page). */
export const getServerSideProps = customLegalServerProps

export default LegalDocumentPage
