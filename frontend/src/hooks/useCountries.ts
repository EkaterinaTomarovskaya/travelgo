import { useEffect, useState } from 'react'
import { getCountries } from '../services/countryService'
import type { Country } from '../types/country'

export function useCountries() {
  const [countries, setCountries] = useState<Country[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const loadCountries = async () => {
      try {
        const data = await getCountries()
        if (active) setCountries(data)
      } catch {
        if (active) setError('Не удалось загрузить направления. Попробуйте позже.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadCountries()

    return () => {
      active = false
    }
  }, [])

  return { countries, loading, error }
}
