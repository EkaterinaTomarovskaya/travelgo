
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, MapPin, Users } from 'lucide-react'
import { useCountries } from '../hooks/useCountries'

function SearchPanel() {
  const { countries, loading, error } = useCountries()
  const navigate = useNavigate()

  const [countrySlug, setCountrySlug] = useState('')
  const [startDate, setStartDate] = useState('')
  const [adultsCount, setAdultsCount] = useState('2')
  const [formError, setFormError] = useState('')

  const today = new Date().toLocaleDateString('en-CA')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    if (!countrySlug) {
      setFormError('Сначала выбери страну.')
      return
    }

    if (!startDate) {
      setFormError('Укажи дату начала путешествия.')
      return
    }

    if (startDate < today) {
      setFormError('Дата начала не может быть в прошлом.')
      return
    }

    const params = new URLSearchParams({
      start_date: startDate,
      adults_count: adultsCount,
    })

    navigate(`/countries/${countrySlug}?${params.toString()}`)
  }

  const fieldClassName =
    'min-w-0 rounded-xl border border-[#153f3d]/10 bg-white px-4 py-3.5 transition focus-within:border-[#153f3d]/40 focus-within:ring-2 focus-within:ring-[#153f3d]/5'

  const controlClassName =
    'mt-2.5 w-full min-w-0 bg-transparent text-[15px] font-medium text-[#153f3d] outline-none'

  return (
    <section className="px-5 pt-20 md:px-10 md:pt-28">
      <div className="mx-auto max-w-[1440px] rounded-[1.75rem] bg-[#dcefe8] p-5 md:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#64857b]">
              YOUR NEXT ADVENTURE
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#153f3d] md:text-5xl">
              С чего начнём?
            </h2>
          </div>

          <span className="text-xs font-semibold tracking-wide text-[#64857b] md:text-sm">
            DESIGN YOUR TRIP — 01/03
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid items-stretch gap-3 md:grid-cols-[0.9fr_1fr_0.8fr_200px]"
        >
          <label className={fieldClassName}>
            <span className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-[#8b9990]">
              <MapPin size={15} strokeWidth={1.8} />
              НАПРАВЛЕНИЕ
            </span>

            <select
              value={countrySlug}
              onChange={(event) => setCountrySlug(event.target.value)}
              disabled={loading || !!error}
              className={controlClassName}
            >
              <option value="">
                {loading
                  ? 'Загружаем страны...'
                  : error
                    ? 'Не удалось загрузить страны'
                    : 'Выбери страну'}
              </option>

              {countries.map((country) => (
                <option key={country.id} value={country.slug}>
                  {country.name}
                </option>
              ))}
            </select>
          </label>

          <label className={fieldClassName}>
            <span className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-[#8b9990]">
              <CalendarDays size={15} strokeWidth={1.8} />
              ДАТА НАЧАЛА
            </span>

            <input
              type="date"
              min={today}
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className={controlClassName}
            />
          </label>

          <label className={fieldClassName}>
            <span className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-[#8b9990]">
              <Users size={15} strokeWidth={1.8} />
              ПУТЕШЕСТВЕННИКИ
            </span>

            <select
              value={adultsCount}
              onChange={(event) => setAdultsCount(event.target.value)}
              className={controlClassName}
            >
              {Array.from({ length: 10 }, (_, index) => index + 1).map(
                (count) => (
                  <option key={count} value={count}>
                    {count} {count === 1 ? 'взрослый' : 'взрослых'}
                  </option>
                ),
              )}
            </select>
          </label>

          <button
            type="submit"
            disabled={loading || !!error}
            className="flex min-h-[76px] w-full items-center justify-center gap-3 rounded-full bg-[#ef8067] px-7 text-sm font-semibold text-white transition hover:bg-[#dc6b53] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Создать
            <ArrowUpRight size={19} strokeWidth={1.8} />
          </button>
        </form>

        {formError && (
          <p role="alert" className="mt-3 text-sm font-semibold text-[#c94a30]">
            {formError}
          </p>
        )}

        <p className="mt-4 text-xs text-[#64857b]">
          Сначала выбери страну. Остальные параметры можно будет настроить в конструкторе.
        </p>
      </div>
    </section>
  )
}

export default SearchPanel
