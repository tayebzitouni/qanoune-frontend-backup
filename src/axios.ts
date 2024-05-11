import axios from 'axios'

export const axiosAPI = () => {
  const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL

  return axios.create({
    baseURL: `${baseURL}`,
    validateStatus: (status) =>
      status === 200 || status === 201 || status === 204,
  })
}
export default axiosAPI()
