import i18n, { getLanguage } from 'src/utils/i18n';

export default function getErrorMessage(error = {}) {
  const lang = getLanguage();
  return (
    (error.response && error.response.data[lang]) ||
    i18n['something went wrong']
  );
}
