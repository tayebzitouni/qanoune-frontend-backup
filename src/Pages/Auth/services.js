import { axiosAPI } from 'src/axios';

export const registerService = async (data) => {
  const response = await axiosAPI().post('/accounts', data, {
    headers: { 'content-type': 'multipart/form-data' }
  });
  return response.data;
};

export const loginService = async (data) => {
  const response = await axiosAPI().post('/auth/login', data);
  return response.data;
};

export const resetPasswordService = async (data, token) => {
  const response = await axiosAPI().post('/auth/reset-password', data, {
    headers: {
      'reset-password': `Bearer ${token}`
    }
  });
  return response.data;
};

export const forgotPasswordService = async (data) => {
  const response = await axiosAPI().post('/auth/forgot-password', data);
  return response.data;
};

export const fetchProPlans = (filter) => {
  return axiosAPI().post(`/plans/active`, {
    ...filter
  });
};
