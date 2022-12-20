import axios from 'axios'

export const axiosAPI = () => {
  const baseURL = process.env.NEXT_PUBLIC_API_URL

  return axios.create({
    baseURL: `${baseURL}/public/api/v1`,
    validateStatus: (status) =>
      status === 200 || status === 201 || status === 204,
        headers: {
          token: localStorage.getItem('token'),
      }
  })
}
