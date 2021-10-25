import React, { useEffect, useState, useRef } from 'react';
import { connect } from 'react-redux';
import Snackbar from '@material-ui/core/Snackbar';
import Slide from '@material-ui/core/Slide';
import SnackbarContent from '@material-ui/core/SnackbarContent';

import PropTypes from 'prop-types';
import { mapStateToProps } from './mapToProps';
import useStyles from './styles';

const propTypes = {
  notification: PropTypes.objectOf(PropTypes.any).isRequired,
};

const Notification = ({ notification }) => {
  const [open, setOpen] = useState(true);
  const isInitiaState = useRef(true);
  const classes = useStyles();

  const vertical = 'bottom';
  const horizontal = 'right';

  const variantIcon = {
    success: <i className="fa fa-check-circle"></i>,
    warning: <i className="fa fa-exclamation-triangle"></i>,
    error: <i className="fa fa-times-circle"></i>,
    info: <i className="fa fa-info-circle"></i>,
  };
  const [messages, setMessages] = useState(['adaadad']);
  useEffect(() => {
    if (notification.message) {
      if (typeof notification.message === 'string') {
        Promise.resolve(setMessages([notification.message]));
      } else {
        Promise.resolve(setMessages([...notification.message]));
      }
    }

    if (isInitiaState.current) isInitiaState.current = false;
    else setOpen(true);
  }, [notification]);

  const handleClose = () => {
    setOpen(false);
  };

  return (
    !!notification.message && (
      <Snackbar
        style={{ zIndex: 999999 }}
        anchorOrigin={{ vertical, horizontal }}
        key={`${vertical},${horizontal}`}
        open={open}
        onClose={handleClose}
        autoHideDuration={notification.type === 'error' ? 60000 : 6000}
      >
        <SnackbarContent
          className={classes[notification.type]}
          aria-describedby="client-snackbar"
          message={
            <div id="client-snackbar" className={classes.message}>
              {variantIcon[notification.type]}
              {messages.map((message, index) => [
                <div key={`${index + 1}-div`}>{message}</div>,
                index !== messages.length && <br key={`${index + 1}-br`} />
              ])}
            </div>
          }
          action={[
            <button
              key="close"
              aria-label="close"
              color="inherit"
              onClick={handleClose}
            >
              <i className="fa fa-times"></i>
            </button>
          ]}
        />
        {/* )} */}
      </Snackbar>
    )
  );
};

Notification.propTypes = propTypes;

export default connect(mapStateToProps)(Notification);
