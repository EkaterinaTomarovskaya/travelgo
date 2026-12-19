
import api from './api'
import type { StoreTripPayload, Trip } from '../types/trip'

interface ApiDataResponse<T> {
  data: T
}

export async function createTrip(payload: StoreTripPayload): Promise<Trip> {
  const response = await api.post<ApiDataResponse<Trip>>('/trips', payload)
  return response.data.data
}

export async function fetchTrips(): Promise<Trip[]> {
  const response = await api.get<ApiDataResponse<Trip[]>>('/trips')
  return response.data.data
}

export async function submitTrip(tripId: number): Promise<Trip> {
  const response = await api.post<ApiDataResponse<Trip>>(
    `/trips/${tripId}/submit`,
  )
  return response.data.data
}

export async function deleteTrip(tripId: number): Promise<void> {
  await api.delete(`/trips/${tripId}`)
}
