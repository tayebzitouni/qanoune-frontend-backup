import React from 'react';
import MapContainer from '../../Map'

const Location = () => {
   const mapStyles = {
     width: '70%',
     height: '500px'
   };
    return (
      <>
        <div className="job_info account_info">
          <div className="sec_title text-center">
            <div className="info_head">
              <i className="ti-receipt"></i>
              <h6 className="f_p f_600 f_size_18 t_color3">Localisation</h6>
            </div>
            <div style={mapStyles}>
              <MapContainer />
            </div>
          </div>
        </div>
      </>
    );
}
export default Location;