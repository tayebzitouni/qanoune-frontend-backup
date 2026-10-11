import React, { PropsWithChildren } from 'react'

import QanouneChat from '@/components/Chatbot/QanouneChat'
import Footer from '@/components/Footer/Footer'
import SiteHeader from '@/components/Qanoune/SiteHeader'

type Props = {
  /**
   * Styling hooks for the old UI/CustomNavbar, which SiteHeader replaced.
   *
   * They are IGNORED. Around twenty pages still pass them — they selected a
   * light or dark navbar to suit each hero, which the new header does not need:
   * it is one opaque bar in the flow rather than a transparent one overlaid on
   * the content.
   *
   * Still accepted rather than removed so that dropping the header did not turn
   * into a twenty-file edit in the same change. Worth stripping from the call
   * sites, and from here, as its own commit.
   */
  mClass?: string
  nClass?: string
  cClass?: string
  slogo?: string
  hbtnClass?: string

  /** Still live: sets a background class on the wrapper. */
  bgClass?: string
}

const Layout = (props: PropsWithChildren<Props>) => {
  const { children, bgClass } = props

  return (
    <div className={`body_wrapper ${bgClass}`}>
      <SiteHeader />
      <main>{children}</main>
      <Footer />
      <QanouneChat />
    </div>
  )
}

export default Layout
