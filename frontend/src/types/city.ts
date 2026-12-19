
export interface City {
  id: number
  country_id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  country?: {
    id: number
    name: string
    slug: string
  }
}

export interface CitiesResponse {
  data: City[]
}

export interface CityResponse {
  data: City
}
