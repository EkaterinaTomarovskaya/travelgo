
import api from './api'
import type { Hotel } from '../types/hotel'

interface HotelsResponse {
  data: Hotel[]
}

export const getHotels = async (
  countrySlug: string,
  citySlug: string,
): Promise<Hotel[]> => {
  const response = await api.get<HotelsResponse>(
    `/countries/${countrySlug}/cities/${citySlug}/hotels`,
  )

  return response.data.data
}
