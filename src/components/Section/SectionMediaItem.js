import React, { Component } from 'react';

class SectionMediaItem extends Component {
  render() {
    let { rowClass, roundClass } = this.props;
    return (
      <div className={`row erp_item_features ${rowClass}`}>
        <div className='col-lg-6'>
          <div className='erp_features_img_two'>
            <img src={require('src/img/boost.png')} width='550' alt='' />
          </div>
        </div>
        <div className='col-lg-6'>
          <div className='erp_content_two'>
            <div className='hosting_title erp_title'>
              <h3>Boostez vos performances</h3>
            </div>
            <div className='media erp_item'>
              <div className={`icon blue`}>
                <i className={`icon_menu-square_alt2`}></i>
              </div>
              <div className='media-body'>
                <h5> Demandez un bilan de performance digitale.. </h5>
              </div>
            </div>
            <div className='media erp_item'>
              <div className={`icon blue`}>
                <i className={`icon_menu-square_alt2`}></i>
              </div>
              <div className='media-body'>
                <h5>Choisissez la formule adaptée à vos besoins</h5>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
export default SectionMediaItem;
