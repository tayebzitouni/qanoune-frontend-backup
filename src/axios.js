import axios from 'axios';

export const axiosAPI = () => {
  const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  return axios.create({
    baseURL: `${baseURL}/public/api/v1`,
    validateStatus: (status) =>
      status === 200 || status === 201 || status === 204
  });
};

export const privateAxiosAPI = () => {
  const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  return axios.create({
    baseURL: `${baseURL}/api/v1`,
    validateStatus: (status) =>
      status === 200 || status === 201 || status === 204
  });
};
