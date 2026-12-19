
import { Link, useParams, useSearchParams } from 'react-router-dom'

import Header from '../components/Header'
import Footer from '../components/Footer'
import BackButton from '../components/BackButton'
import { useCity } from '../hooks/useCity'
import { useHotels } from '../hooks/useHotels'

const EUR_TO_RUB = 89

function formatRub(priceEur: string | number): string {
  const price = Number(priceEur) || 0
  return `${Math.round(price * EUR_TO_RUB).toLocaleString('ru-RU')} ₽`
}

function CityPage() {
  const { countrySlug = '', citySlug = '' } = useParams()
  const [searchParams] = useSearchParams()

  const {
    city,
    loading: cityLoading,
    error: cityError,
  } = useCity(countrySlug, citySlug)

  const {
    hotels,
    loading: hotelsLoading,
    error: hotelsError,
  } = useHotels(countrySlug, citySlug)

  // Сохраняем параметры поиска при переходе в конструктор и обратно.
  const builderParams = new URLSearchParams()

  const startDate = searchParams.get('start_date')
  const adultsCount = searchParams.get('adults_count')

  if (startDate) {
    builderParams.set('start_date', startDate)
  }

  if (adultsCount) {
    builderParams.set('adults_count', adultsCount)
  }

  const builderQuery = builderParams.toString()

  const countryBackUrl = `/countries/${countrySlug}${
    builderQuery ? `?${builderQuery}` : ''
  }`

  const builderBaseUrl = city
    ? `/trip-builder?country=${encodeURIComponent(countrySlug)}&city=${encodeURIComponent(citySlug)}${builderQuery ? `&${builderQuery}` : ''}`
    : '/trip-builder'

  return (
    <div className="min-h-screen bg-[#f6f3e9] text-[#153f3d]">
      <Header />

      <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {cityLoading ? (
          <p className="py-16 text-center text-sm text-[#64857b]">
            Загружаем информацию о городе...
          </p>
        ) : cityError ? (
          <p className="py-16 text-center text-sm text-[#ef8067]">
            {cityError}
          </p>
        ) : !city ? (
          <section className="py-16 text-center">
            <h1 className="text-2xl font-bold">Город не найден</h1>

            <p className="mt-3 text-sm text-[#64857b]">
              Проверьте выбранное направление.
            </p>

            <BackButton
              to="/#destinations"
              label="Вернуться к направлениям"
            />
          </section>
        ) : (
          <>
            <div className="mb-8">
              <div className="flex flex-wrap gap-2 text-sm text-[#64857b]">
                <Link
                  to="/#destinations"
                  className="underline underline-offset-4 hover:text-[#153f3d]"
                >
                  Направления
                </Link>

                <span>/</span>

                <Link
                  to={countryBackUrl}
                  className="underline underline-offset-4 hover:text-[#153f3d]"
                >
                  {city.country?.name ?? countrySlug}
                </Link>

                <span>/</span>
                <span>{city.name}</span>
              </div>

              <div className="mt-6 grid gap-8 md:grid-cols-2 md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#64857b]">
                    Ваше направление
                  </p>

                  <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
                    {city.name}
                  </h1>

                  {city.description && (
                    <p className="mt-5 max-w-xl text-base leading-7 text-[#64857b]">
                      {city.description}
                    </p>
                  )}

                  <p className="mt-3 text-sm text-[#64857b]">
                    {city.country?.name}
                  </p>

                  <Link
                    to={builderBaseUrl}
                    className="mt-6 inline-flex rounded-xl bg-[#153f3d] px-5 py-3 text-sm font-semibold text-[#f6f3e9] transition hover:bg-[#245b55]"
                  >
                    Перейти к планированию
                  </Link>
                </div>

                {city.image && (
                  <div className="overflow-hidden rounded-3xl">
                    <img
                      src={city.image}
                      alt={city.name}
                      className="h-64 w-full object-cover md:h-80"
                    />
                  </div>
                )}
              </div>
            </div>

            <section className="mt-12">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64857b]">
                  Проживание
                </p>

                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Отели в городе {city.name}
                </h2>

                <p className="mt-2 text-sm text-[#64857b]">
                  Выберите отель, затем категорию номера и даты проживания.
                </p>
              </div>

              {hotelsLoading ? (
                <p className="py-10 text-sm text-[#64857b]">
                  Загружаем отели...
                </p>
              ) : hotelsError ? (
                <p className="py-10 text-sm text-[#ef8067]">
                  {hotelsError}
                </p>
              ) : hotels.length === 0 ? (
                <p className="rounded-2xl bg-white p-6 text-sm text-[#64857b]">
                  В этом городе пока нет доступных отелей.
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {hotels.map((hotel) => {
                    const activeRooms =
                      hotel.rooms?.filter((room) => room.is_active) ?? []

                    const lowestPrice = activeRooms.length
                      ? Math.min(
                          ...activeRooms.map(
                            (room) =>
                              Number(room.price_per_night_eur) || 0,
                          ),
                        )
                      : null

                    return (
                      <Link
                        key={hotel.id}
                        to={`${builderBaseUrl}&hotelId=${hotel.id}`}
                        className="group block overflow-hidden rounded-2xl border border-[#153f3d]/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef8067]"
                      >
                        {hotel.image ? (
                          <div className="overflow-hidden">
                            <img
                              src={hotel.image}
                              alt={hotel.name}
                              className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          </div>
                        ) : (
                          <div className="flex h-48 items-center justify-center bg-[#dcefe8] text-sm text-[#64857b]">
                            {hotel.name}
                          </div>
                        )}

                        <div className="p-5">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-xl font-bold transition group-hover:text-[#ef8067]">
                              {hotel.name}
                            </h3>

                            {hotel.rating && (
                              <span className="shrink-0 rounded-lg bg-[#f6f3e9] px-2 py-1 text-xs font-semibold">
                                ★ {hotel.rating}
                              </span>
                            )}
                          </div>

                          {hotel.address && (
                            <p className="mt-2 text-xs text-[#64857b]">
                              {hotel.address}
                            </p>
                          )}

                          {activeRooms.length > 0 && (
                            <div className="mt-4 border-t border-[#153f3d]/10 pt-4">
                              <p className="text-xs text-[#64857b]">
                                Категории номеров
                              </p>

                              <div className="mt-2 space-y-2">
                                {activeRooms.map((room) => (
                                  <div
                                    key={room.id}
                                    className="flex items-center justify-between gap-3 text-sm"
                                  >
                                    <span>{room.room_type.name}</span>

                                    <span className="font-semibold">
                                      {formatRub(room.price_per_night_eur)}
                                      <span className="font-normal text-[#64857b]">
                                        {' '}
                                        / ночь
                                      </span>
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {lowestPrice !== null && (
                            <p className="mt-4 text-xs text-[#64857b]">
                              Стоимость от{' '}
                              <span className="font-semibold text-[#153f3d]">
                                {formatRub(lowestPrice)}
                              </span>{' '}
                              за ночь
                            </p>
                          )}

                          <span className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#153f3d] px-4 py-3 text-sm font-semibold text-[#f6f3e9] transition group-hover:bg-[#245b55]">
                            Выбрать отель
                          </span>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
            </section>

            <BackButton
              to={countryBackUrl}
              label="Вернуться к городам"
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default CityPage
