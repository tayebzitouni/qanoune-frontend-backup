import React, { useRef } from 'react'
import { connect } from 'react-redux'
import { mapStateToProps, mapDispatchToProps } from 'src/stores/auth/mapToProps'
import { useNavigate } from 'react-router-dom'
import CustomNavbar from 'src/components/UI/CustomNavbar'
import Footer from 'src/components/Footer/Footer'
import PriceData from 'src/components/Pricing/PriceData'
import SectionMedia from 'src/components/Section/SectionMedia'
import ProPriceSection from 'src/components/Pricing/ProPriceSection'
import CustomModal from 'src/components/UI/CustomModal'
import SignupWidget from 'src/widgets/SignupWidget'

const Signup = ({ onRegister, onFetchProPlans, proPlans, registerStatus }) => {
  const [open, setOpen] = React.useState(false)
  const navigate = useNavigate()

  const onCloseModal = () => {
    setOpen(false)
    navigate('/')
  }

  const scrollDown = useRef(null)

  return (
    <div className='body_wrapper blue_background'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <SignupWidget />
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
        Veuillez patienter jusqu'à la validation de vos informations par l'administrateur. 
        Un e-mail de confirmation vous sera envoyé une fois votre compte validé. `}
        open={open}
        onClose={onCloseModal}
      />
      <Footer />
    </div>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Signup)
