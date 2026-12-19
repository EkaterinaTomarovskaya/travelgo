export interface TripStopRelationName {
  id: number
  name: string
}

export interface TripStopHotelRoom {
  id: number
  room_type?: TripStopRelationName
}

export interface TripStop {
  id: number
  trip_id: number
  country_id: number
  city_id: number
  hotel_id: number
  hotel_room_id: number
  position: number
  arrival_date: string
  departure_date: string
  nights_count: number
  price_per_night_eur: string
  total_price_eur: string
  country?: TripStopRelationName
  city?: TripStopRelationName
  hotel?: TripStopRelationName
  hotel_room?: TripStopHotelRoom
}

export interface TripFlight {
  id: number
  trip_id: number
  direction: 'outbound' | 'return'
  origin_city: string
  origin_airport: string | null
  destination_city: string
  destination_airport: string | null
  airline: string | null
  flight_number: string | null
  departure_at: string
  arrival_at: string
  price_eur: string
}

export interface TripUser {
  id: number
  name: string
  email: string
}

export interface Trip {
  id: number
  user_id: number
  user?: TripUser
  status: string
  start_date: string
  end_date: string
  adults_count: number
  total_price_eur: string
  currency: string
  stops: TripStop[]
  flights?: TripFlight[]
}

export interface StoreTripPayload {
  country_id: number
  city_id: number
  hotel_id: number
  hotel_room_id: number
  start_date: string
  end_date: string
  adults_count: number
  origin_city?: string
  flight_offer_ids?: number[]
}