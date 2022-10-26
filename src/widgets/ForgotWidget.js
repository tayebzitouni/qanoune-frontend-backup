import { useRouter } from 'next/router'
import { useState } from 'react'
import { connect } from 'react-redux'
import CustomModal from 'src/components/UI/CustomModal'
import ForgotForm from 'src/Layouts/Auth/ForgotForm/ForgotForm'
import { mapDispatchToProps, mapStateToProps } from 'src/stores/auth/mapToProps'

const Forgot = ({ onForgotPassword, forgotPasswordStatus, loading }) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const onOpenModal = () => {
    setOpen(true)
  }
  const onCloseModal = () => {
    setOpen(false)
    router.push('/')
  }

  return (
    <>
      <ForgotForm
        onForgotPassword={onForgotPassword}
        forgotPasswordStatus={forgotPasswordStatus}
        onOpenModal={onOpenModal}
        loading={loading}
      />
      <CustomModal
        status='success'
        title='Réinitialisation de mot de passe'
        subtitle={``}
        content={`Un e-mail a été envoyé à votre adresse mail. suivez les instructions fournies pour réinitialiser votre mot de passe`}
        open={open}
        onClose={onCloseModal}
      />
    </>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Forgot)
