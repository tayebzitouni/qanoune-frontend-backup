import React, { Component } from 'react';
import Modal from 'react-responsive-modal';

const CustomModal = props => {
  const { open, onClose, title, content, status } = props;
  return (
    <Modal
      open={open}
      onClose={onClose}
      styles={{
        modal: {
          maxWidth: 'unset',
          width: '50%',
          padding: '0',
          borderRadius: '15px'
        },
        overlay: {
          background: 'rgba(0, 0, 0, 0.5)'
        },
        closeButton: {
          background: 'white'
        }
      }}
      center
    >
      <section className="custom_modal_header text-center">
        <div className={status}>
          <i className="fa fa-check-circle"></i>
        </div>
        <h2 className="modal_title"> {title} </h2>
      </section>
      <section className="custom_modal_body">
        <p> {content} </p>
      </section>
      {/* <section className="custom_modal_footer text-right">
        <button className="btn_get" onClick={onClose}> D'accord </button>
      </section> */}
    </Modal>
  );
};

export default CustomModal;
