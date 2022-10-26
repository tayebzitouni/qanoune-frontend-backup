import { useRouter } from 'next/router'
import Layout from 'src/Layouts/Layout'
import ResetPasswordWidget from 'src/widgets/ResetPasswordWidget'

const Page = () => {
  const router = useRouter()
  const { token } = router.query
  return <ResetPasswordWidget resetToken={token} />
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
