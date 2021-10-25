import React, {Component} from 'react';
import Reveal from 'react-reveal'
class AdjectifItem extends Component{
    render(){
        var{title, description, icon, rclass, iclass} = this.props;
        return (
          <div className="col-lg-3 col-sm-6 text-center">
            <Reveal bottom cascade>
              <div className={`p_service_item ${rclass}`}>
                {/* <div className={`icon ${iclass}`}><i className={`ti-${icon}`}></i></div> */}
                <h5 className="adj_title f_600 f_p f_size_18 text-center pink_underline">
                  {title}
                </h5>
                <p
                  className="f_400 text-left"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              </div>
            </Reveal>
          </div>
        );
    }
}
export default AdjectifItem;