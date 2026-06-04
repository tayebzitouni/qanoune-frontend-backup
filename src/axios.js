import axios from 'axios'

export const axiosAPI = () => {
  // During SSR (Node — no `window`) use the internal Docker URL so the
  // container can reach the backend service directly; in the browser use the
  // public URL baked into the client bundle at build time.
  const baseURL =
    typeof window === 'undefined'
      ? process.env.INTERNAL_BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL
      : process.env.NEXT_PUBLIC_BACKEND_URL

  return axios.create({
    baseURL: `${baseURL}`,
    validateStatus: (status) =>
      status === 200 || status === 201 || status === 204,
  })
}
export default axiosAPI()
