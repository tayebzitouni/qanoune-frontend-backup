import { PropsWithChildren } from 'react'
import { FaCheckCircle } from 'react-icons/fa'
import Modal from 'react-responsive-modal'
import 'react-responsive-modal/styles.css'
type Props = {
  open: boolean
  onClose: () => void
  title: string,
  status: string
}
const CustomModal = (props: PropsWithChildren<Props>) => {
  const { open, onClose, title, status, children } = props
  return (
    <Modal
      open={open}
      onClose={onClose}
      styles={{
        modal: {
          maxWidth: 'unset',
          width: '50%',
          padding: '0',
          borderRadius: '15px',
        },
        overlay: {
          background: 'rgba(0, 0, 0, 0.5)',
        },
        closeButton: {
          background: 'white',
        },
      }}
      center
    >
      <section className='custom_modal_header text-center'>
        <div className={status}>
          <FaCheckCircle />
        </div>
        <h2 className='modal_title'> {title} </h2>
      </section>
      <section className='custom_modal_body'>
          {children}
      </section>
    </Modal>
  )
}

export default CustomModal
