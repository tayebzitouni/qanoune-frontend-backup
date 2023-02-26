import { useRouter } from 'next/router'
import React from 'react'
import { connect } from 'react-redux'

import CustomModal from '@/components/UI/CustomModal'
import ResetForm from '@/Layouts/Auth/ResetPassword/ResetForm'
import { mapDispatchToProps, mapStateToProps } from '@/stores/auth/mapToProps'

const ResetPassword = ({
  onResetPassword,
  resetPasswordStatus,
  loading,
  user,
  resetToken,
}) => {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()

  const onOpenModal = () => {
    setOpen(true)
  }
  const onCloseModal = () => {
    setOpen(false)
    router.push('/login')
  }

  return (
    <>
      <ResetForm
        onResetPassword={onResetPassword}
        resetPasswordStatus={resetPasswordStatus}
        onOpenModal={onOpenModal}
        loading={loading}
        resetToken={resetToken}
        user={user}
      />
      <CustomModal
        status='success'
        title='Mot de passe mis à jour'
        subtitle={``}
        content={` Votre mot de passe a bien été enregistrée. 
        Veuillez vous authentifiez avec vos identifiant.`}
        open={open}
        onClose={onCloseModal}
      />
    </>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(ResetPassword)
