import React from 'react';
import { IconContext } from 'react-icons';
import { FaArrowRight, FaCheck } from 'react-icons/fa';


interface FeatureItemProps {
  iconName: 'arrow' | 'check';
  text: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ iconName, text }) => {
  const getIcon = (key: string) => {
    switch (key) {
      case 'arrow':
        return <FaArrowRight />;
      case 'check':
        return <FaCheck />;
      default:
        return null;
    }
  };

  const icon = getIcon(iconName);

  return (
    <IconContext.Provider value={{ color: '#f29100' }}>
      <li>
        {icon ? <span>{icon}&nbsp;</span> : null}
        <span dangerouslySetInnerHTML={{ __html: text }} />
      </li>
    </IconContext.Provider>
  );
};

export default FeatureItem;
