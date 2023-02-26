import Footer from '@/components/Footer/Footer'
import Breadcrumb from '@/components/Section/Breadcrumb'
import CustomNavbar from '@/components/UI/CustomNavbar'
import AccountWidget from '@/widgets/AccountWidget'

const DirectoryView = () => {
  return (
    <>
      <div className='body_wrapper'>
        <CustomNavbar
          mClass='menu_four hosting_menu'
          nClass='w_menu'
          slogo='sticky_logo'
        />
        <h1 style={{ display: 'none' }}>Annuaires Professionnel</h1>
        <Breadcrumb
          breadcrumbClass='breadcrumb_area'
          title='Détails du profile'
        />
        <AccountWidget pClass='pt-10 mb-0' />
        <Footer />
      </div>
    </>
  )
}
export default DirectoryView
