
import { useEffect, useState } from 'react'
import { getCitiesByCountry } from '../services/cityService'
import type { City } from '../types/city'

export function useCities(countrySlug: string | undefined) {
  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!countrySlug) {
      setCities([])
      setLoading(false)
      return
    }

    let active = true

    const loadCities = async () => {
      try {
        setLoading(true)
        setError(null)
        setCities([])

        const data = await getCitiesByCountry(countrySlug)

        if (active) {
          setCities(data)
        }
      } catch {
        if (active) {
          setError('Не удалось загрузить города.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCities()

    return () => {
      active = false
    }
  }, [countrySlug])

  return { cities, loading, error }
}
