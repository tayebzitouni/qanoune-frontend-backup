import Footer from 'src/components/Footer/Footer'
import CustomNavbar from 'src/components/UI/CustomNavbar'

const Layout = ({
  children,
  mClass,
  nClass,
  cClass,
  slogo,
  hbtnClass,
  bgClass,
}) => {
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
