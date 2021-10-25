import React, { Component } from 'react';
import Reveal from 'react-reveal/Reveal';
class LinkWidget extends Component {
  render() {
    let FooterData = this.props.FooterData;
    var { ftitle, mentionLegal } = this.props;
    return (
      <Reveal effect="fadeInUp" duration={1200}>
        <div className="col-lg-3 col-md-6">
          <div
            className="f_widget about-widget pl_50 wow fadeInLeft"
            data-wow-delay="0.4s"
          >
            <h3 className="f-title f_600 t_color f_size_18 mb_40">{ftitle}</h3>
            <ul className="list-unstyled f_list">
              {FooterData.map((item, index) => {
                return (
                  <li key={index}>
                    <a href={item.url}>{item.text}</a>
                  </li>
                );
              })}

              {mentionLegal ? (
                <li key="last">
                  <a href="https://stg-qanoune-storage.s3.us-east-2.amazonaws.com/cadre_juridique_v5.pdf">
                    Mentions légales
                  </a>
                </li>
              ) : (
                ''
              )}
            </ul>
          </div>
        </div>
      </Reveal>
    );
  }
}

export default LinkWidget;
