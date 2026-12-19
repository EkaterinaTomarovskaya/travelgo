
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  LogOut,
  Mail,
  MapPin,
  Plane,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'
import {
  fetchAdminTrips,
  updateAdminTripStatus,
  type AdminTripStatistics,
  type TripStatus,
} from '../services/adminTripService'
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
  draft: 'bg-stone-100 text-stone-600',
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
  cancelled: 'bg-gray-100 text-gray-600',
}

const FILTERS: { label: string; value: TripStatus }[] = [
  { label: 'Ожидают', value: 'pending' },
  { label: 'Подтверждены', value: 'confirmed' },
  { label: 'Отклонены', value: 'rejected' },
]

const EMPTY_STATISTICS: AdminTripStatistics = {
  total: 0,
  pending: 0,
  confirmed: 0,
  rejected: 0,
}

function formatRub(amountEur: string): string {
  const amount = Number.parseFloat(amountEur) || 0

  return `${Math.round(amount * EUR_TO_RUB).toLocaleString('ru-RU')} ₽`
}

function formatDate(value: string): string {
  if (!value) return '—'

  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(
    'ru-RU',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    },
  )
}

function formatDateTime(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function FlightDetails({ flight }: { flight: TripFlight }) {
  return (
    <div className="rounded-2xl bg-[#f6f3e9] p-4">
      <div className="flex items-center gap-2 text-sm font-bold text-[#153f3d]">
        <Plane size={16} className="text-[#e47c62]" />
        {flight.direction === 'outbound'
          ? 'Перелёт туда'
          : 'Перелёт обратно'}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div>
          <p className="font-bold">{flight.origin_city}</p>
          <p className="text-xs text-[#64857b]">
            {flight.origin_airport || 'Аэропорт не указан'}
          </p>
          <p className="mt-1 text-xs text-[#64857b]">
            {formatDateTime(flight.departure_at)}
          </p>
        </div>

        <Plane size={18} className="hidden text-[#e47c62] sm:block" />

        <div className="sm:text-right">
          <p className="font-bold">{flight.destination_city}</p>
          <p className="text-xs text-[#64857b]">
            {flight.destination_airport || 'Аэропорт не указан'}
          </p>
          <p className="mt-1 text-xs text-[#64857b]">
            {formatDateTime(flight.arrival_at)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-[#153f3d]/10 pt-3 text-xs text-[#64857b]">
        <span>
          {[flight.airline, flight.flight_number]
            .filter(Boolean)
            .join(' · ') || 'Информация о рейсе отсутствует'}
        </span>
        <span className="font-bold text-[#153f3d]">
          {formatRub(flight.price_eur)}
        </span>
      </div>
    </div>
  )
}

function AdminPage() {
  const { user, loading: authLoading, signOut } = useAuth()

  const [trips, setTrips] = useState<Trip[]>([])
  const [statistics, setStatistics] =
    useState<AdminTripStatistics>(EMPTY_STATISTICS)

  const [loadingTrips, setLoadingTrips] = useState(true)
  const [filter, setFilter] = useState<TripStatus>('pending')
  const [expandedTripId, setExpandedTripId] = useState<number | null>(null)
  const [busyTripId, setBusyTripId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (authLoading || user?.role !== 'admin') return

    let active = true

    setLoadingTrips(true)
    setError(null)

    fetchAdminTrips(filter)
      .then((result) => {
        if (active) {
          setTrips(result.trips)
          setStatistics(result.statistics)
        }
      })
      .catch(() => {
        if (active) {
          setError('Не удалось загрузить заявки. Попробуйте обновить страницу.')
        }
      })
      .finally(() => {
        if (active) setLoadingTrips(false)
      })

    return () => {
      active = false
    }
  }, [authLoading, user, filter, refreshKey])

  const handleStatusChange = async (
    tripId: number,
    status: 'confirmed' | 'rejected',
  ) => {
    setBusyTripId(tripId)
    setError(null)
    setSuccess(null)

    try {
      await updateAdminTripStatus(tripId, status)

      setExpandedTripId(null)
      setSuccess(
        status === 'confirmed'
          ? `Заявка №${tripId} подтверждена.`
          : `Заявка №${tripId} отклонена.`,
      )

      // Повторно загружаем список и статистику с backend.
      setRefreshKey((current) => current + 1)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            'Не удалось изменить статус заявки.',
        )
      } else {
        setError('Произошла непредвиденная ошибка.')
      }
    } finally {
      setBusyTripId(null)
    }
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f3e9] text-[#153f3d]">
        Загрузка...
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-[#f6f3e9] text-[#153f3d]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-[#153f3d] px-6 py-7 text-white lg:flex">
        <Link to="/" className="text-2xl font-black tracking-tight">
          travel<span className="text-[#ef8067]">go</span>
        </Link>

        <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">
          Administration
        </div>

        <div className="mt-12 rounded-2xl bg-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#ef8067]">
              <ShieldCheck size={21} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="text-xs text-white/55">Администратор</p>
            </div>
          </div>
        </div>

        <nav className="mt-9 space-y-2">
          <div className="flex items-center gap-3 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold">
            <CalendarDays size={18} />
            Заявки на путешествия
          </div>
        </nav>

        <div className="mt-auto space-y-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={17} />
            На сайт
          </Link>

          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
            Выйти
          </button>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="border-b border-[#153f3d]/10 bg-white/75 px-5 py-5 backdrop-blur md:px-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e47c62]">
                TravelGo / Admin
              </p>
              <h1 className="mt-1 text-2xl font-black md:text-3xl">
                Управление заявками
              </h1>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <Link
                to="/"
                className="rounded-full border border-[#153f3d]/15 p-2.5"
                aria-label="На главную"
              >
                <ArrowLeft size={18} />
              </Link>

              <button
                type="button"
                onClick={() => void signOut()}
                className="rounded-full border border-[#153f3d]/15 p-2.5"
                aria-label="Выйти"
              >
                <LogOut size={18} />
              </button>
            </div>

            <div className="hidden items-center gap-2 rounded-full bg-[#dcefe8] px-4 py-2 text-xs font-bold text-[#153f3d] sm:flex">
              <ShieldCheck size={15} />
              Администратор
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl space-y-8 px-5 py-8 md:px-10">
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Всего заявок',
                value: statistics.total,
                icon: CalendarDays,
                style: 'bg-white',
              },
              {
                label: 'Ожидают решения',
                value: statistics.pending,
                icon: Clock3,
                style: 'bg-[#fff0d6]',
              },
              {
                label: 'Подтверждены',
                value: statistics.confirmed,
                icon: Check,
                style: 'bg-[#dcefe8]',
              },
              {
                label: 'Отклонены',
                value: statistics.rejected,
                icon: X,
                style: 'bg-[#fce5e0]',
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className={`rounded-2xl border border-[#153f3d]/10 p-5 ${item.style}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#64857b]">{item.label}</p>
                    <Icon size={19} className="text-[#64857b]" />
                  </div>
                  <p className="mt-3 text-3xl font-black">{item.value}</p>
                </div>
              )
            })}
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">Заявки пользователей</h2>
                <p className="mt-1 text-sm text-[#64857b]">
                  Просматривайте путешествия и принимайте решения.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRefreshKey((current) => current + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#153f3d]/15 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-[#dcefe8]"
              >
                <RefreshCw size={15} />
                Обновить список
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                    filter === item.value
                      ? 'bg-[#153f3d] text-white'
                      : 'border border-[#153f3d]/10 bg-white text-[#64857b] hover:border-[#153f3d]/30'
                  }`}
                >
                  {item.label}
                  {item.value === 'pending' && (
                    <span className="ml-2">{statistics.pending}</span>
                  )}
                </button>
              ))}
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                {success}
              </div>
            )}

            {loadingTrips ? (
              <div className="mt-6 rounded-2xl bg-white p-10 text-center text-sm text-[#64857b]">
                Загружаем заявки...
              </div>
            ) : trips.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-[#153f3d]/20 bg-white p-10 text-center">
                <CalendarDays
                  size={30}
                  className="mx-auto text-[#64857b]"
                />
                <p className="mt-3 font-bold">Заявок пока нет</p>
                <p className="mt-1 text-sm text-[#64857b]">
                  В этой категории пока нет путешествий.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {trips.map((trip) => {
                  const firstStop = trip.stops?.[0]
                  const isExpanded = expandedTripId === trip.id
                  const isBusy = busyTripId === trip.id

                  const destination =
                    firstStop?.country?.name && firstStop?.city?.name
                      ? `${firstStop.country.name}, ${firstStop.city.name}`
                      : `Путешествие №${trip.id}`

                  const hotel = firstStop?.hotel?.name || 'Отель не указан'
                  const room =
                    firstStop?.hotel_room?.room_type?.name || 'Номер не указан'

                  return (
                    <article
                      key={trip.id}
                      className="overflow-hidden rounded-2xl border border-[#153f3d]/10 bg-white"
                    >
                      <div className="p-5 md:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-[#e47c62]">
                                ЗАЯВКА №{trip.id}
                              </span>

                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${
                                  STATUS_STYLES[trip.status] ||
                                  'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {STATUS_LABELS[trip.status] || trip.status}
                              </span>
                            </div>

                            <h3 className="mt-2 text-lg font-black">
                              {destination}
                            </h3>

                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#64857b]">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays size={15} />
                                {formatDate(trip.start_date)} —{' '}
                                {formatDate(trip.end_date)}
                              </span>

                              <span className="inline-flex items-center gap-1.5">
                                <Users size={15} />
                                {trip.adults_count} взр.
                              </span>

                              <span className="inline-flex items-center gap-1.5">
                                <BedDouble size={15} />
                                {hotel}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-xl font-black">
                              {formatRub(trip.total_price_eur)}
                            </p>
                            <p className="text-xs text-[#64857b]">
                              Общая стоимость
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#153f3d]/10 pt-4">
                          <div className="min-w-0">
                            <p className="font-semibold">
                              {trip.user?.name || `Пользователь №${trip.user_id}`}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64857b]">
                              <Mail size={13} />
                              {trip.user?.email || 'Email не указан'}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {trip.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleStatusChange(trip.id, 'rejected')
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                                >
                                  <X size={15} />
                                  Отклонить
                                </button>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleStatusChange(trip.id, 'confirmed')
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-full bg-[#153f3d] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#245b55] disabled:opacity-50"
                                >
                                  <Check size={15} />
                                  {isBusy ? 'Обработка...' : 'Подтвердить'}
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTripId(
                                  isExpanded ? null : trip.id,
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#f6f3e9] px-4 py-2.5 text-xs font-bold transition hover:bg-[#e9e9df]"
                            >
                              {isExpanded ? 'Скрыть' : 'Подробнее'}
                              {isExpanded ? (
                                <ChevronUp size={15} />
                              ) : (
                                <ChevronDown size={15} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-5 border-t border-[#153f3d]/10 bg-[#fbfaf5] p-5 md:p-6">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl bg-white p-4">
                              <p className="text-xs font-bold uppercase tracking-wider text-[#64857b]">
                                Клиент
                              </p>
                              <p className="mt-2 font-bold">
                                {trip.user?.name || 'Не указан'}
                              </p>
                              <p className="mt-1 text-sm text-[#64857b]">
                                {trip.user?.email || 'Email не указан'}
                              </p>
                              <p className="mt-2 text-xs text-[#64857b]">
                                ID пользователя: {trip.user_id}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-white p-4">
                              <p className="text-xs font-bold uppercase tracking-wider text-[#64857b]">
                                Параметры путешествия
                              </p>
                              <p className="mt-2 flex items-center gap-2 text-sm">
                                <MapPin size={15} />
                                {destination}
                              </p>
                              <p className="mt-2 flex items-center gap-2 text-sm">
                                <CalendarDays size={15} />
                                {formatDate(trip.start_date)} —{' '}
                                {formatDate(trip.end_date)}
                              </p>
                              <p className="mt-2 flex items-center gap-2 text-sm">
                                <Users size={15} />
                                {trip.adults_count} взрослых
                              </p>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-white p-4">
                            <h4 className="font-bold">Размещение</h4>
                            <div className="mt-3 space-y-2 text-sm text-[#64857b]">
                              <p>Отель: {hotel}</p>
                              <p>Категория номера: {room}</p>
                              <p>
                                Заезд:{' '}
                                {formatDate(firstStop?.arrival_date || '')}
                              </p>
                              <p>
                                Выезд:{' '}
                                {formatDate(firstStop?.departure_date || '')}
                              </p>
                              <p>
                                Количество ночей:{' '}
                                {firstStop?.nights_count ?? '—'}
                              </p>
                              <p>
                                Стоимость проживания:{' '}
                                {firstStop
                                  ? formatRub(firstStop.total_price_eur)
                                  : '—'}
                              </p>
                            </div>
                          </div>

                          <div>
                            <h4 className="mb-3 font-bold">Авиабилеты</h4>

                            {!trip.flights?.length ? (
                              <p className="rounded-2xl bg-white p-4 text-sm text-[#64857b]">
                                Пользователь не выбирал авиабилеты.
                              </p>
                            ) : (
                              <div className="space-y-3">
                                {trip.flights.map((flight) => (
                                  <FlightDetails
                                    key={flight.id}
                                    flight={flight}
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#153f3d] p-4 text-white">
                            <span className="text-sm font-medium">
                              Итоговая стоимость
                            </span>
                            <span className="text-xl font-black">
                              {formatRub(trip.total_price_eur)}
                            </span>
                          </div>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <footer className="pb-8 text-center text-xs text-[#64857b]">
            TravelGo Administration · Управление бронированиями
          </footer>
        </div>
      </main>
    </div>
  )
}

export default AdminPage
