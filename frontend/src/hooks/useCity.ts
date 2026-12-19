
import { useEffect, useState } from 'react'
import { getCityBySlug } from '../services/cityService'
import type { City } from '../types/city'

export function useCity(
  countrySlug: string | undefined,
  citySlug: string | undefined,
) {
  const [city, setCity] = useState<City | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!countrySlug || !citySlug) {
      setError('Город не найден')
      setLoading(false)
      return
    }

    let cancelled = false

    const loadCity = async () => {
      try {
        setLoading(true)
        setError(null)

        const data = await getCityBySlug(countrySlug, citySlug)

        if (!cancelled) {
          setCity(data)
        }
      } catch {
        if (!cancelled) {
          setCity(null)
          setError('Не удалось загрузить информацию о городе')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadCity()

    return () => {
      cancelled = true
    }
  }, [countrySlug, citySlug])

  return { city, loading, error }
}
