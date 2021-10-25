import { axiosAPI } from 'src/axios';

export const fetchHomeArticles = () => {
  return axiosAPI().get(`/articles/home`);
};

export const fetchSkills = () => {
  return axiosAPI().get(
    `/skills`
  );
};

export const sendServiceRequest = async data => {
  const response = await axiosAPI().post('/serviceRequests', data);
  return response.data;
};