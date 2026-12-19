
import { useEffect, useState } from 'react'
import { getHotels } from '../services/hotelService'
import type { Hotel } from '../types/hotel'

export function useHotels(
  countrySlug: string | undefined,
  citySlug: string | undefined,
) {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!countrySlug || !citySlug) {
      setLoading(false)
      return
    }

    const loadHotels = async () => {
      try {
        setLoading(true)
        setError(null)

        const data = await getHotels(countrySlug, citySlug)
        setHotels(data)
      } catch {
        setError('Не удалось загрузить отели.')
      } finally {
        setLoading(false)
      }
    }

    loadHotels()
  }, [countrySlug, citySlug])

  return { hotels, loading, error }
}
