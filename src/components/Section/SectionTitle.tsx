import React from 'react';
import { Fade } from 'react-awesome-reveal';

interface SectionTitleProps {
  Title: string;
  TitleP: string;
  tClass?: string;
  sClass?: string;
  dClass?: string;
}

const SectionTitle: React.FC<SectionTitleProps> = ({ Title, TitleP, tClass = '', sClass = '', dClass = '' }) => {
  return (
    <div className={`${sClass}`}>
      <Fade direction='up' duration={1300}>
        <h2 className={`f_p f_size_30 l_height50 f_600 ${tClass}`}>{Title}</h2>
      </Fade>
      <Fade direction='up' duration={1600}>
        <p className={`f_400 f_size_18 mb-0 ${dClass}`}>{TitleP}</p>
      </Fade>
    </div>
  );
}

export default SectionTitle;
