import Layout from 'src/Layouts/Layout'
import ForgotWidget from 'src/widgets/ForgotWidget'

const Page = () => {
  return <ForgotWidget />
}

Page.getLayout = (page) => {
  return (
    <Layout
      slogo='sticky_logo'
      mClass='menu_four'
      nClass='w_menu ml-auto mr-auto'
      bgClass='blue_background'
    >
      {page}
    </Layout>
  )
}

export default Page
