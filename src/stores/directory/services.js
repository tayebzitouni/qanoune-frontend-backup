import { axiosAPI } from 'src/axios'

export const fetchAccounts = (data) => {
  return axiosAPI().post(`/accounts/search`, data)
}

export const getAccount = (id) => {
  return axiosAPI().get(`/accounts/${id}`, {
    headers: {
      token: localStorage.getItem('token'),
    }
  })
}

export const fetchSkills = () => {
  return axiosAPI().get(`/skills`)
}

export const fetchCountries = () => {
  return axiosAPI().get(`/countries`)
}

export const fetchProfessions = () => {
  return axiosAPI().get(`/professions`)
}

export const incrementPhoneClick = (id) => {
  return axiosAPI().put(`/accounts/phoneClickCount/${id}`)
}

export const incrementVisit = (id) => {
  return axiosAPI().put(`/accounts/visitCount/${id}`)
}
