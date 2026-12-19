
export interface RoomType {
  id: number
  name: 'Standard' | 'Superior' | 'Suite'
  slug: string
  description: string | null
}

export interface HotelRoom {
  id: number
  room_type_id: number
  price_per_night_eur: string
  max_guests: number
  total_rooms: number
  is_active: boolean
  room_type: RoomType
}

export interface Hotel {
  id: number
  city_id: number
  name: string
  slug: string
  address: string | null
  description: string | null
  rating: string | null
  image: string | null
  rooms: HotelRoom[]
}
