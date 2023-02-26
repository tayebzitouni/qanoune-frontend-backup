import { useRouter } from 'next/router'
import { useRef } from 'react'
import { connect } from 'react-redux'

import Footer from '@/components/Footer/Footer'
import PriceData from '@/components/Pricing/PriceData'
import ProPriceSection from '@/components/Pricing/ProPriceSection'
import SectionMedia from '@/components/Section/SectionMedia'
import CustomModal from '@/components/UI/CustomModal'
import CustomNavbar from '@/components/UI/CustomNavbar'
import { mapStateToProps, mapDispatchToProps } from '@/stores/auth/mapToProps'
import SignupWidget from '@/widgets/SignupWidget'

const Signup = ({ toggleSignupSuccessModal, signupSuccessModal }) => {
  const router = useRouter()
  const { plan } = router.query
  const onCloseModal = () => {
    toggleSignupSuccessModal(false)
    router.push('/')
  }

  const scrollDown = useRef(null)

  return (
    <div className='body_wrapper blue_background'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <SignupWidget defaultPlan={plan} />
      <SectionMedia scrollDown={scrollDown} />
      <ProPriceSection
        title="Plans d'adhésion à destination des professionnels du droit et du chiffre"
        PriceData={PriceData}
        tClass={'no_word_break'}
      />
      <CustomModal
        status='success'
        title='Inscription enregistrée'
        subtitle={``}
        content={` Votre inscription a bien été enregistrée. 
        Veuillez patienter jusqu'à la validation de vos informations par l&apos;administrateur. 
        Un e-mail de confirmation vous sera envoyé une fois votre compte validé. `}
        open={signupSuccessModal}
        onClose={onCloseModal}
      />
      <Footer />
    </div>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Signup)
