import { PropsWithChildren } from 'react'

import Footer from '@/components/Footer/Footer'
import CustomNavbar from '@/components/UI/CustomNavbar'

type Props = {
  mClass?: string
  nClass?:string
  cClass?: string
  slogo?: string
  hbtnClass?: string
  bgClass?: string
}

const Layout = (props: PropsWithChildren<Props>) => {
  const {
    children,
    mClass,
    nClass,
    cClass,
    slogo,
    hbtnClass,
    bgClass,
  } = props
  
  return (
    <div className={`body_wrapper ${bgClass}`}>
      <CustomNavbar
        mClass={mClass}
        nClass={nClass}
        cClass={cClass}
        slogo={slogo}
        hbtnClass={hbtnClass}
      />
      <main>{children}</main>
      <Footer />
    </div>
  )
}

export default Layout
