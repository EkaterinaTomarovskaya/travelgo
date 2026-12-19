
import api from './api'
import type { City, CitiesResponse, CityResponse } from '../types/city'

export const getCitiesByCountry = async (
  countrySlug: string,
): Promise<City[]> => {
  const response = await api.get<CitiesResponse>(
    `/countries/${countrySlug}/cities`,
  )

  return response.data.data
}

export const getCityBySlug = async (
  countrySlug: string,
  citySlug: string,
): Promise<City> => {
  const response = await api.get<CityResponse>(
    `/countries/${countrySlug}/cities/${citySlug}`,
  )

  return response.data.data
}
