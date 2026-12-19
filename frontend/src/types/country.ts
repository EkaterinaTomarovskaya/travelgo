export interface Country {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  is_active: boolean
  cities_count: number
  created_at: string
  updated_at: string
}

export interface CountriesResponse {
  data: Country[]
}
