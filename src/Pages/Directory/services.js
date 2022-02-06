import { axiosAPI } from 'src/axios';

export const fetchAccounts = (filter) => {
  return axiosAPI().post(`/accounts/search`, {
    ...filter,
    type: 'PRO',
    limit: filter.pageSize
  });
};

export const getAccount = (id) => {
  return axiosAPI().get(`/accounts/${id}`);
};

export const fetchSkills = () => {
  return axiosAPI().get(`/skills`);
};

export const incrementPhoneClick = (id) => {
  return axiosAPI().put(`/accounts/phoneClickCount/${id}`);
};

export const incrementVisit = (id) => {
  return axiosAPI().put(`/accounts/visitCount/${id}`);
};
