import api from './api'
import type { FlightOffer, FlightOfferParams } from '../types/flight'

interface ApiDataResponse<T> {
  data: T
}

export async function fetchFlightOffers(
  params: FlightOfferParams,
): Promise<FlightOffer[]> {
  const response = await api.get<ApiDataResponse<FlightOffer[]>>(
    '/flight-offers',
    { params },
  )

  return response.data.data
}