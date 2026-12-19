
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import {
  BedDouble,
  Calendar,
  ChevronDown,
  ChevronUp,
  Mail,
  MapPin,
  Plane,
  Send,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'

import Header from '../components/Header'
import Footer from '../components/Footer'
import { useAuth } from '../contexts/AuthContext'
import { deleteTrip, fetchTrips, submitTrip } from '../services/tripService'
import type { Trip, TripFlight } from '../types/trip'

const EUR_TO_RUB = 89

const STATUS_LABELS: Record<string, string> = {
  draft: 'Черновик',
  pending: 'На подтверждении',
  confirmed: 'Подтверждено',
  rejected: 'Отклонено',
  cancelled: 'Отменено',
}

const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-[#e9e9df] text-[#64736a]',
  pending: 'bg-[#fff0d6] text-[#98651e]',
  confirmed: 'bg-[#dcefe8] text-[#153f3d]',
  rejected: 'bg-[#fce5e0] text-[#b84e39]',
  cancelled: 'bg-[#eeeeee] text-[#777777]',
}

function formatRub(amountEur: string): string {
  const parsed = Number.parseFloat(amountEur) || 0

  return `${Math.round(parsed * EUR_TO_RUB).toLocaleString('ru-RU')} ₽`
}

function formatDateTime(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function FlightCard({ flight }: { flight: TripFlight }) {
  const isOutbound = flight.direction === 'outbound'

  return (
    <div className="rounded-2xl border border-[#153f3d]/10 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Plane
            size={17}
            className="text-[#e47c62]"
          />
          <span className="text-sm font-bold text-[#153f3d]">
            {isOutbound ? 'Перелёт туда' : 'Перелёт обратно'}
          </span>
        </div>

        <span className="rounded-full bg-[#f6f3e9] px-3 py-1 text-xs font-semibold text-[#64857b]">
          {formatRub(flight.price_eur)}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div>
          <p className="text-lg font-bold text-[#153f3d]">
            {flight.origin_city}
          </p>
          {flight.origin_airport && (
            <p className="text-xs text-[#64857b]">
              {flight.origin_airport}
            </p>
          )}
          <p className="mt-1 text-sm text-[#64857b]">
            {formatDateTime(flight.departure_at)}
          </p>
        </div>

        <div className="hidden text-[#e47c62] sm:block">
          <Plane size={20} />
        </div>

        <div className="sm:text-right">
          <p className="text-lg font-bold text-[#153f3d]">
            {flight.destination_city}
          </p>
          {flight.destination_airport && (
            <p className="text-xs text-[#64857b]">
              {flight.destination_airport}
            </p>
          )}
          <p className="mt-1 text-sm text-[#64857b]">
            {formatDateTime(flight.arrival_at)}
          </p>
        </div>
      </div>

      {(flight.airline || flight.flight_number) && (
        <div className="mt-3 border-t border-[#153f3d]/10 pt-3 text-xs text-[#64857b]">
          {[flight.airline, flight.flight_number]
            .filter(Boolean)
            .join(' · ')}
        </div>
      )}
    </div>
  )
}

function ProfilePage() {
  const { user, loading: authLoading } = useAuth()

  const [trips, setTrips] = useState<Trip[]>([])
  const [loadingTrips, setLoadingTrips] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionTripId, setActionTripId] = useState<number | null>(null)
  const [expandedTripId, setExpandedTripId] = useState<number | null>(null)

  useEffect(() => {
    if (!user) {
      setLoadingTrips(false)
      return
    }

    let isMounted = true

    setLoadingTrips(true)
    setError(null)

    fetchTrips()
      .then((data) => {
        if (isMounted) {
          setTrips(data)
        }
      })
      .catch(() => {
        if (isMounted) {
          setError('Не удалось загрузить список путешествий.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadingTrips(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [user])

  const handleSubmitTrip = async (tripId: number) => {
    setActionError(null)
    setActionTripId(tripId)

    try {
      const updated = await submitTrip(tripId)

      setTrips((prev) =>
        prev.map((trip) => (trip.id === tripId ? updated : trip)),
      )
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setActionError(
          err.response?.data?.message || 'Не удалось отправить заявку.',
        )
      } else {
        setActionError('Непредвиденная ошибка при отправке заявки.')
      }
    } finally {
      setActionTripId(null)
    }
  }

  const handleDeleteTrip = async (tripId: number) => {
    const confirmed = window.confirm(
      'Вы действительно хотите удалить это путешествие?',
    )

    if (!confirmed) return

    setActionError(null)
    setActionTripId(tripId)

    try {
      await deleteTrip(tripId)

      setTrips((prev) => prev.filter((trip) => trip.id !== tripId))

      if (expandedTripId === tripId) {
        setExpandedTripId(null)
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setActionError(
          err.response?.data?.message || 'Не удалось удалить путешествие.',
        )
      } else {
        setActionError('Непредвиденная ошибка при удалении.')
      }
    } finally {
      setActionTripId(null)
    }
  }

  if (authLoading) {
    return (
      <>
        <Header />
        <main className="min-h-[65vh] bg-[#f6f3e9] px-5 py-12 text-[#153f3d]">
          <div className="mx-auto max-w-5xl text-sm text-[#64857b]">
            Загрузка профиля...
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (!user) {
    return (
      <>
        <Header />
        <main className="min-h-[65vh] bg-[#f6f3e9] px-5 py-12 text-[#153f3d]">
          <div className="mx-auto max-w-xl rounded-2xl border border-[#153f3d]/15 bg-white p-8 text-center">
            <h1 className="text-2xl font-bold">Вы не авторизованы</h1>
            <p className="mt-2 text-sm text-[#64857b]">
              Войдите в аккаунт, чтобы просмотреть профиль и свои путешествия.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-block rounded-full bg-[#153f3d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#245b55]"
            >
              Войти
            </Link>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />

      <main className="min-h-[65vh] bg-[#f6f3e9] px-5 py-10 text-[#153f3d] md:px-10">
        <div className="mx-auto max-w-5xl space-y-8">

          <section className="rounded-3xl border border-[#153f3d]/15 bg-white p-6 md:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e47c62]">
              Личный кабинет
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight">
              Профиль путешественника
            </h1>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl bg-[#f6f3e9] p-4">
                <UserRound size={20} className="text-[#64857b]" />
                <div>
                  <p className="text-xs text-[#64857b]">Имя</p>
                  <p className="font-semibold">{user.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-[#f6f3e9] p-4">
                <Mail size={20} className="text-[#64857b]" />
                <div>
                  <p className="text-xs text-[#64857b]">Электронная почта</p>
                  <p className="font-semibold">{user.email}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#153f3d]/15 bg-white p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-bold">Мои путешествия</h2>

              <Link
                to="/destinations"
                className="rounded-full bg-[#153f3d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ef8067]"
              >
                Создать новое
              </Link>
            </div>

            {actionError && (
              <div
                role="alert"
                className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {actionError}
              </div>
            )}

            {loadingTrips ? (
              <p className="mt-6 text-sm text-[#64857b]">
                Загружаем путешествия...
              </p>
            ) : error ? (
              <p className="mt-6 text-sm text-[#ef8067]">{error}</p>
            ) : trips.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-[#f6f3e9] p-6 text-center">
                <p className="text-sm text-[#64857b]">
                  У вас пока нет сохранённых путешествий.
                </p>

                <Link
                  to="/destinations"
                  className="mt-3 inline-block text-sm font-bold text-[#153f3d] underline underline-offset-4"
                >
                  Выбрать направление
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {trips.map((trip) => {
                  const firstStop = trip.stops?.[0]

                  const destinationTitle =
                    firstStop?.country?.name && firstStop?.city?.name
                      ? `${firstStop.country.name}, ${firstStop.city.name}`
                      : `Путешествие #${trip.id}`

                  const hotelLine = firstStop?.hotel?.name
                    ? firstStop.hotel_room?.room_type?.name
                      ? `${firstStop.hotel.name} — ${firstStop.hotel_room.room_type.name}`
                      : firstStop.hotel.name
                    : null

                  const isBusy = actionTripId === trip.id
                  const isExpanded = expandedTripId === trip.id

                  const flights = trip.flights || []

                  return (
                    <article
                      key={trip.id}
                      className="rounded-2xl border border-[#153f3d]/15 bg-[#f6f3e9]/60 p-5 md:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold">
                              {destinationTitle}
                            </span>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                STATUS_STYLES[trip.status] ||
                                'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {STATUS_LABELS[trip.status] || trip.status}
                            </span>
                          </div>

                          {hotelLine && (
                            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium">
                              <BedDouble
                                size={15}
                                className="text-[#64857b]"
                              />
                              {hotelLine}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap gap-4 text-sm text-[#64857b]">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar size={15} />
                              {trip.start_date} → {trip.end_date}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <Users size={15} />
                              {trip.adults_count} взр.
                            </span>

                            {firstStop && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin size={15} />
                                {firstStop.nights_count} ноч.
                              </span>
                            )}
                          </div>

                          {flights.length > 0 && (
                            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[#64857b]">
                              <Plane size={15} />
                              Выбрано авиабилетов: {flights.length}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-3">
                          <div className="text-right">
                            <p className="text-xl font-black text-[#153f3d]">
                              {formatRub(trip.total_price_eur)}
                            </p>
                            <p className="text-xs text-[#64857b]">
                              Путешествие #{trip.id}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {trip.status === 'draft' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSubmitTrip(trip.id)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#153f3d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#245b55] disabled:opacity-50"
                              >
                                <Send size={13} />
                                Отправить заявку
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteTrip(trip.id)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#ef8067]/50 bg-white px-3.5 py-2 text-xs font-semibold text-[#c94a30] transition hover:bg-[#ef8067]/10 disabled:opacity-50"
                            >
                              <Trash2 size={13} />
                              Удалить
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-[#153f3d]/10 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTripId(isExpanded ? null : trip.id)
                          }
                          className="flex w-full items-center justify-between text-sm font-semibold text-[#153f3d] transition hover:text-[#e47c62]"
                        >
                          {isExpanded ? 'Скрыть подробности' : 'Подробнее о путешествии'}

                          {isExpanded ? (
                            <ChevronUp size={18} />
                          ) : (
                            <ChevronDown size={18} />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-4 space-y-4">
                            {firstStop && (
                              <div className="rounded-2xl bg-white p-4">
                                <h3 className="font-bold">Размещение</h3>

                                <div className="mt-3 space-y-2 text-sm text-[#64857b]">
                                  <p>
                                    Страна: {firstStop.country?.name || '—'}
                                  </p>
                                  <p>
                                    Город: {firstStop.city?.name || '—'}
                                  </p>
                                  <p>
                                    Отель: {firstStop.hotel?.name || '—'}
                                  </p>
                                  <p>
                                    Категория номера:{' '}
                                    {firstStop.hotel_room?.room_type?.name || '—'}
                                  </p>
                                  <p>
                                    Заезд: {firstStop.arrival_date}
                                  </p>
                                  <p>
                                    Выезд: {firstStop.departure_date}
                                  </p>
                                  <p>
                                    Количество ночей: {firstStop.nights_count}
                                  </p>
                                  <p className="font-semibold text-[#153f3d]">
                                    Стоимость проживания:{' '}
                                    {formatRub(firstStop.total_price_eur)}
                                  </p>
                                </div>
                              </div>
                            )}

                            <div>
                              <h3 className="mb-3 font-bold">
                                Авиабилеты
                              </h3>

                              {flights.length === 0 ? (
                                <p className="rounded-2xl bg-white p-4 text-sm text-[#64857b]">
                                  Авиабилеты не выбраны.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  {flights.map((flight) => (
                                    <FlightCard
                                      key={flight.id}
                                      flight={flight}
                                    />
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between rounded-2xl bg-[#153f3d] p-4 text-white">
                              <span className="text-sm font-medium">
                                Общая стоимость путешествия
                              </span>
                              <span className="text-xl font-black">
                                {formatRub(trip.total_price_eur)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default ProfilePage
