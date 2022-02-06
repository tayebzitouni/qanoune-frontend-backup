import React from 'react';
import Reveal from 'react-reveal/Reveal';

const SectionTitle = (props) => {
  let { Title, TitleP, tClass, sClass, dClass } = props;
  return (
    <div className={`${sClass}`}>
      <Reveal effect='fadeInUp' duration={1300}>
        <h2 className={`f_p f_size_30 l_height50 f_600 ${tClass}`}>{Title}</h2>
      </Reveal>
      <Reveal effect='fadeInUp' duration={1600}>
        <p className={`f_400 f_size_18 mb-0 ${dClass}`}>{TitleP}</p>
      </Reveal>
    </div>
  );
};
export default SectionTitle;
