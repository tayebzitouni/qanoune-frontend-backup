import { axiosAPI } from '../../../axios';

const axios = axiosAPI();

const getPublicKey = async () => {
  const { data } = await axios.get('/stripe/public-key');

  return data;
};

const pay = async order => {
  try {
    const response = await axios.post('/stripe/order/pay', order);
    return response.data;
  } catch (err) {
    console.error(err);
  }
};

const confirmPay = async order => {
  try {
    const { data } = await axios.post('/stripe/order/confirmpay', order);

    return data;
  } catch (err) {
    console.error(err);
  }
};

const checkSignet = async order => {
  try {
    const { data } = await axios.post(`/epay/order/signet/check`, order);
    return data;
  } catch (err) {
    console.error(err);
  }
};

export default {
  getPublicKey,
  pay,
  confirmPay,
  checkSignet
};
