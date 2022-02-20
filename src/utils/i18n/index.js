import LocalizedStrings from 'react-localization';

import en from './en';
import fr from './fr';

const Strings = new LocalizedStrings({
  en,
  fr
});

// TODO:: may be refactor `setSession` and use it whenever session manipulation is needed.
export const setSession = (lang) => {
  if (lang) {
    localStorage.setItem('lang', lang);
  } else {
    localStorage.removeItem('lang');
  }
};

export const setLanguage = (lang) => {
  Strings.setLanguage(lang);
  setSession(lang);
};

export const getLanguage = () => localStorage.getItem('lang');

export default Strings;
