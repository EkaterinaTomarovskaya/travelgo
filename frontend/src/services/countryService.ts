import api from './api'
import type { Country, CountriesResponse } from '../types/country'

export const getCountries = async (): Promise<Country[]> => {
  const response = await api.get<CountriesResponse>('/countries')

  return response.data.data
}

export const getCountryBySlug = async (
  slug: string,
): Promise<Country> => {
  const response = await api.get<{ data: Country }>(
    `/countries/${slug}`,
  )

  return response.data.data
}
