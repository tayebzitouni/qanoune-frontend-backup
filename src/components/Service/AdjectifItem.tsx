import React, { Component } from 'react';
import { Fade } from 'react-awesome-reveal';

interface AdjectifItemProps {
  title: string;
  description: string;
  rclass: string;
  icon?: any;
  iclass?: string;
}

class AdjectifItem extends Component<AdjectifItemProps> {
  render() {
    const { title, description, rclass, icon, iclass } = this.props;
    return (
      <div className='col-lg-3 col-sm-6 text-center'>
        <Fade cascade>
          <div className={`p_service_item ${rclass}`}>
            <h5 className='adj_title f_600 f_p f_size_18 text-center pink_underline'>
              {title}
            </h5>
            <p
              className='f_400 text-left'
              dangerouslySetInnerHTML={{ __html: description }}
            />
          </div>
        </Fade>
      </div>
    );
  }
}

export default AdjectifItem;
