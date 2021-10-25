import React from 'react';
// import CircularProgress from '@material-ui/core/CircularProgress';

const classes = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
};

const Loader = props => {
  return (
    <div style={classes.wrapper}>
      {/* <CircularProgress size={props.size || 45} style={classes.fabProgress} /> */}
      ...loading
    </div>
  );
};

export default Loader;
