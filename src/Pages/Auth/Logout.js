import React, { useEffect } from 'react';
import { useHistory } from 'react-router';

const Logout = () => {

  let history = useHistory();
  useEffect(() => {
    localStorage.removeItem('auth');
    history.push({
      pathname: '/'
    });
  }, [history]);

  return (
    <div className="body_wrapper blue_background">
      Logout
    </div>
  );
};

export default Logout;
