
import api from './api'
import type { Trip } from '../types/trip'

export type TripStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'

interface ApiDataResponse<T> {
  data: T
  message?: string
}

export interface AdminTripStatistics {
  total: number
  pending: number
  confirmed: number
  rejected: number
}

interface AdminTripsResponse {
  data: Trip[]
  statistics: AdminTripStatistics
}

export interface AdminTripsResult {
  trips: Trip[]
  statistics: AdminTripStatistics
}

export async function fetchAdminTrips(
  status?: TripStatus,
): Promise<AdminTripsResult> {
  const response = await api.get<AdminTripsResponse>(
    '/admin/trips',
    {
      params: status ? { status } : {},
    },
  )

  return {
    trips: response.data.data,
    statistics: response.data.statistics,
  }
}

export async function updateAdminTripStatus(
  tripId: number,
  status: 'confirmed' | 'rejected',
): Promise<Trip> {
  const response = await api.patch<ApiDataResponse<Trip>>(
    `/admin/trips/${tripId}/status`,
    { status },
  )

  return response.data.data
}
