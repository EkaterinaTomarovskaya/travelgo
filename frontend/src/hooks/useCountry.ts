import { useEffect, useState } from 'react'
import { getCountryBySlug } from '../services/countryService'
import { getCitiesByCountry } from '../services/cityService'
import type { Country } from '../types/country'
import type { City } from '../types/city'

export function useCountry(slug: string | undefined) {
  const [country, setCountry] = useState<Country | null>(null)
  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) {
      setError('Страна не найдена')
      setLoading(false)
      return
    }

    let cancelled = false

    const loadCountry = async () => {
      try {
        setLoading(true)
        setError(null)

        const [countryData, citiesData] = await Promise.all([
          getCountryBySlug(slug),
          getCitiesByCountry(slug),
        ])

        if (!cancelled) {
          setCountry(countryData)
          setCities(citiesData)
        }
      } catch {
        if (!cancelled) {
          setError('Не удалось загрузить информацию о стране')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadCountry()

    return () => {
      cancelled = true
    }
  }, [slug])

  return { country, cities, loading, error }
}