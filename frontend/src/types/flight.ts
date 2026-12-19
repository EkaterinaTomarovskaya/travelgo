export type FlightDirection = 'outbound' | 'return'

export interface FlightOffer {
  id: number
  direction: FlightDirection
  origin_city: string
  origin_airport: string
  destination_city: string
  destination_airport: string
  airline: string
  flight_number: string
  departure_at: string
  arrival_at: string
  duration_minutes: number
  price_eur: string
}

export interface FlightOfferParams {
  destination_city_id: number
  origin_city: string
  date: string
  direction: FlightDirection
}