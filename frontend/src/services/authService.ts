
import api, { backendUrl } from './api'
import type { User } from '../types/user'

interface AuthResponse {
  message: string
  user: User
}

export const getCsrfCookie = async () => {
  await api.get(`${backendUrl}/sanctum/csrf-cookie`)
}

export const register = async (data: {
  name: string
  email: string
  password: string
  password_confirmation: string
}): Promise<AuthResponse> => {
  await getCsrfCookie()
  const response = await api.post('/register', data)
  return response.data
}

export const login = async (data: {
  email: string
  password: string
}): Promise<AuthResponse> => {
  await getCsrfCookie()
  const response = await api.post('/login', data)
  return response.data
}

export const logout = async () => {
  const response = await api.post('/logout')
  return response.data
}

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get('/user')
  return response.data
}
