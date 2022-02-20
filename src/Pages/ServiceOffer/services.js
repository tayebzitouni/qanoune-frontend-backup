import { axiosAPI } from 'src/axios';

export const fetchClientPlans = (filter) => {
  return axiosAPI().post(`/plans/client`, {
    ...filter
  });
};

export const createClientService = async (data) => {
  const response = await axiosAPI().post('/accounts/client', data);
  return response.data;
};
