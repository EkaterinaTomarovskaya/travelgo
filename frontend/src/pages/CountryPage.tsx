
import { Link, useParams, useSearchParams } from 'react-router-dom'

import Header from '../components/Header'
import Footer from '../components/Footer'
import BackButton from '../components/BackButton'
import { useCountries } from '../hooks/useCountries'
import { useCities } from '../hooks/useCities'

function CountryPage() {
  const { slug = '' } = useParams()
  const [searchParams] = useSearchParams()

  const {
    countries,
    loading: countriesLoading,
    error: countriesError,
  } = useCountries()

  const {
    cities,
    loading: citiesLoading,
    error: citiesError,
  } = useCities(slug)

  const country = countries.find((item) => item.slug === slug)

  // Сохраняем параметры поиска при переходе к городу.
  const preservedParams = new URLSearchParams()

  const startDate = searchParams.get('start_date')
  const adultsCount = searchParams.get('adults_count')

  if (startDate) {
    preservedParams.set('start_date', startDate)
  }

  if (adultsCount) {
    preservedParams.set('adults_count', adultsCount)
  }

  const queryString = preservedParams.toString()
  const preservedQuery = queryString ? `?${queryString}` : ''

  return (
    <div className="min-h-screen bg-[#f6f3e9] text-[#153f3d]">
      <Header />

      <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {countriesLoading ? (
          <p className="py-16 text-center text-sm text-[#64857b]">
            Загружаем информацию о стране...
          </p>
        ) : countriesError ? (
          <p className="py-16 text-center text-sm text-[#ef8067]">
            {countriesError}
          </p>
        ) : !country ? (
          <section className="py-16 text-center">
            <h1 className="text-2xl font-bold">Страна не найдена</h1>

            <p className="mt-3 text-sm text-[#64857b]">
              Возможно, направление было удалено или ссылка устарела.
            </p>

            <BackButton
              to="/#destinations"
              label="Вернуться к направлениям"
            />
          </section>
        ) : (
          <>
            <div className="mb-10">
              <div className="mt-2 grid gap-8 md:grid-cols-2 md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#64857b]">
                    Страна для путешествия
                  </p>

                  <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
                    {country.name}
                  </h1>

                  {country.description && (
                    <p className="mt-5 max-w-xl text-base leading-7 text-[#64857b]">
                      {country.description}
                    </p>
                  )}

                  <p className="mt-5 text-sm font-medium">
                    Доступно городов: {cities.length}
                  </p>
                </div>

                {country.image && (
                  <div className="overflow-hidden rounded-3xl">
                    <img
                      src={country.image}
                      alt={country.name}
                      className="h-64 w-full object-cover md:h-80"
                    />
                  </div>
                )}
              </div>
            </div>

            <section>
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64857b]">
                  Следующий шаг
                </p>

                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Выберите город
                </h2>

                <p className="mt-2 text-sm text-[#64857b]">
                  После выбора города вы сможете подобрать отель и номер.
                </p>
              </div>

              {citiesLoading ? (
                <p className="py-10 text-sm text-[#64857b]">
                  Загружаем города...
                </p>
              ) : citiesError ? (
                <p className="py-10 text-sm text-[#ef8067]">
                  {citiesError}
                </p>
              ) : cities.length === 0 ? (
                <p className="rounded-2xl bg-white p-6 text-sm text-[#64857b]">
                  В этой стране пока нет доступных городов.
                </p>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {cities.map((city) => (
                    <Link
                      key={city.id}
                      to={`/countries/${country.slug}/cities/${city.slug}${preservedQuery}`}
                      className="group block overflow-hidden rounded-2xl border border-[#153f3d]/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef8067]"
                    >
                      {city.image ? (
                        <div className="overflow-hidden">
                          <img
                            src={city.image}
                            alt={city.name}
                            className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="flex h-48 items-center justify-center bg-[#dcefe8] text-sm text-[#64857b]">
                          {city.name}
                        </div>
                      )}

                      <div className="p-5">
                        <h3 className="text-xl font-bold transition group-hover:text-[#ef8067]">
                          {city.name}
                        </h3>

                        {city.description && (
                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#64857b]">
                            {city.description}
                          </p>
                        )}

                        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#153f3d] transition group-hover:text-[#ef8067]">
                          Выбрать город
                          <span aria-hidden="true">→</span>
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <BackButton
              to="/#destinations"
              label="Вернуться ко всем направлениям"
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default CountryPage
