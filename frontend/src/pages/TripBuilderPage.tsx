import { useEffect, useMemo, useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import axios from 'axios'

import Header from '../components/Header'
import Footer from '../components/Footer'
import BackButton from '../components/BackButton'
import { useCountries } from '../hooks/useCountries'
import { useCities } from '../hooks/useCities'
import { useHotels } from '../hooks/useHotels'
import { createTrip } from '../services/tripService'
import { fetchFlightOffers } from '../services/flightService'

import type { Country } from '../types/country'
import type { City } from '../types/city'
import type { Hotel, HotelRoom } from '../types/hotel'
import type { Trip } from '../types/trip'
import type { FlightOffer } from '../types/flight'

const EUR_TO_RUB = 89
const MIN_ADULTS = 1
const MAX_ADULTS = 10
const TRIP_DRAFT_KEY = 'travelgo_trip_draft'

const DEPARTURE_CITIES = [
  'Москва',
  'Санкт-Петербург',
  'Екатеринбург',
  'Казань',
  'Новосибирск',
]

interface TripBuilderDraft {
  countrySlug: string
  citySlug: string
  selectedHotelId: number | null
  selectedRoomId: number | null
  checkInDate: string
  checkOutDate: string
  adultsCount: number
  originCity: string
  selectedOutboundId: number | null
  selectedReturnId: number | null
}

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return date
}

function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseDateOnly(checkIn)
  const end = parseDateOnly(checkOut)

  if (!start || !end) {
    return 0
  }

  const diffMs = end.getTime() - start.getTime()
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24))

  return days > 0 ? days : 0
}

function formatRub(amountEur: number): string {
  const rub = Math.round(amountEur * EUR_TO_RUB)
  return `${rub.toLocaleString('ru-RU')} ₽`
}

function formatFlightDate(value: string): string {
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

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) {
    return `${hours} ч`
  }

  return `${hours} ч ${remainingMinutes} мин`
}

function TripBuilderPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()

  const countrySlug = searchParams.get('country') ?? ''
  const citySlug = searchParams.get('city') ?? ''
  const hotelIdParam = searchParams.get('hotelId')
  const initialHotelId = hotelIdParam ? Number(hotelIdParam) : null

  // Восстанавливаем временно сохранённый выбор пользователя.
  const [restoredDraft] = useState<TripBuilderDraft | null>(() => {
    try {
      const rawDraft = sessionStorage.getItem(TRIP_DRAFT_KEY)

      if (!rawDraft) {
        return null
      }

      const draft = JSON.parse(rawDraft) as TripBuilderDraft

      if (
        draft.countrySlug !== countrySlug ||
        draft.citySlug !== citySlug
      ) {
        return null
      }

      return draft
    } catch {
      return null
    }
  })

  // Ссылка для возврата к отелям с сохранением параметров поиска.
  const backParams = new URLSearchParams()

  const backStartDate = searchParams.get('start_date')
  const backAdultsCount = searchParams.get('adults_count')

  if (backStartDate) {
    backParams.set('start_date', backStartDate)
  }

  if (backAdultsCount) {
    backParams.set('adults_count', backAdultsCount)
  }

  const backQuery = backParams.toString()

  const backToHotelsUrl =
    `/countries/${countrySlug}/cities/${citySlug}` +
    (backQuery ? `?${backQuery}` : '')

  const { countries } = useCountries()
  const { cities } = useCities(countrySlug)

  const {
    hotels,
    loading: hotelsLoading,
    error: hotelsError,
  } = useHotels(countrySlug, citySlug)

  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(
    restoredDraft?.selectedHotelId ?? null,
  )

  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(
    restoredDraft?.selectedRoomId ?? null,
  )

  const initialStartDate =
    restoredDraft?.checkInDate ??
    searchParams.get('start_date') ??
    ''

  const [checkInDate, setCheckInDate] = useState(initialStartDate)

  const [checkOutDate, setCheckOutDate] = useState(
    restoredDraft?.checkOutDate ?? '',
  )

  const initialAdultsCount =
    restoredDraft?.adultsCount ??
    Number.parseInt(searchParams.get('adults_count') ?? '2', 10)

  const [adultsCount, setAdultsCount] = useState(() => {
    if (!Number.isFinite(initialAdultsCount)) {
      return 2
    }

    return Math.min(MAX_ADULTS, Math.max(MIN_ADULTS, initialAdultsCount))
  })

  const [originCity, setOriginCity] = useState(
    restoredDraft?.originCity ?? '',
  )

  const [outboundOffers, setOutboundOffers] = useState<FlightOffer[]>([])
  const [returnOffers, setReturnOffers] = useState<FlightOffer[]>([])

  const [selectedOutboundId, setSelectedOutboundId] = useState<number | null>(
    null,
  )

  const [selectedReturnId, setSelectedReturnId] = useState<number | null>(
    null,
  )

  const [flightsLoading, setFlightsLoading] = useState(false)
  const [flightsError, setFlightsError] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [requiresAuth, setRequiresAuth] = useState(false)
  const [savedTrip, setSavedTrip] = useState<Trip | null>(null)

  useEffect(() => {
    if (
      initialHotelId &&
      Number.isFinite(initialHotelId) &&
      hotels.some((hotel) => hotel.id === initialHotelId)
    ) {
      setSelectedHotelId(initialHotelId)
    }
  }, [hotels, initialHotelId])

  const selectedCountry: Country | undefined = useMemo(
    () => countries.find((country) => country.slug === countrySlug),
    [countries, countrySlug],
  )

  const selectedCity: City | undefined = useMemo(
    () => cities.find((city) => city.slug === citySlug),
    [cities, citySlug],
  )

  const selectedHotel: Hotel | undefined = useMemo(
    () => hotels.find((hotel) => hotel.id === selectedHotelId),
    [hotels, selectedHotelId],
  )

  const availableRooms: HotelRoom[] = useMemo(() => {
    if (!selectedHotel?.rooms) {
      return []
    }

    return selectedHotel.rooms.filter((room) => room.is_active)
  }, [selectedHotel])

  const selectedRoom: HotelRoom | undefined = useMemo(
    () => availableRooms.find((room) => room.id === selectedRoomId),
    [availableRooms, selectedRoomId],
  )

  const dateValidationError = useMemo(() => {
    if (!checkInDate && !checkOutDate) {
      return null
    }

    if (!checkInDate || !checkOutDate) {
      return 'Укажите обе даты: заезда и выезда.'
    }

    const start = parseDateOnly(checkInDate)
    const end = parseDateOnly(checkOutDate)

    if (!start || !end) {
      return 'Некорректный формат даты.'
    }

    const today = new Date()
    const todayUtc = new Date(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
    )

    if (start < todayUtc) {
      return 'Дата заезда не может быть в прошлом.'
    }

    if (end <= start) {
      return 'Дата выезда должна быть позже даты заезда.'
    }

    return null
  }, [checkInDate, checkOutDate])

  const nightsCount = useMemo(
    () =>
      dateValidationError
        ? 0
        : calculateNights(checkInDate, checkOutDate),
    [checkInDate, checkOutDate, dateValidationError],
  )

  const adultsValidationError = useMemo(() => {
    if (adultsCount < MIN_ADULTS || adultsCount > MAX_ADULTS) {
      return `Количество взрослых должно быть от ${MIN_ADULTS} до ${MAX_ADULTS}.`
    }

    if (selectedRoom && adultsCount > selectedRoom.max_guests) {
      return `Выбранный номер (${selectedRoom.room_type.name}) вмещает максимум ${selectedRoom.max_guests} гостей.`
    }

    return null
  }, [adultsCount, selectedRoom])

  const pricePerNightEur = useMemo(() => {
    if (!selectedRoom) {
      return 0
    }

    const parsed = Number.parseFloat(selectedRoom.price_per_night_eur)

    return Number.isFinite(parsed) ? parsed : 0
  }, [selectedRoom])

  const hotelTotalEur = pricePerNightEur * nightsCount

  const selectedOutbound = useMemo(
    () => outboundOffers.find((offer) => offer.id === selectedOutboundId),
    [outboundOffers, selectedOutboundId],
  )

  const selectedReturn = useMemo(
    () => returnOffers.find((offer) => offer.id === selectedReturnId),
    [returnOffers, selectedReturnId],
  )

  const flightsTotalEur =
    (Number.parseFloat(selectedOutbound?.price_eur ?? '0') || 0) +
    (Number.parseFloat(selectedReturn?.price_eur ?? '0') || 0)

  const totalPriceEur = hotelTotalEur + flightsTotalEur

  // Загружаем рейсы и восстанавливаем ранее выбранные варианты.
  useEffect(() => {
    setSelectedOutboundId(null)
    setSelectedReturnId(null)
    setOutboundOffers([])
    setReturnOffers([])
    setFlightsError(null)

    if (
      !selectedCity ||
      !originCity ||
      !checkInDate ||
      !checkOutDate ||
      dateValidationError ||
      nightsCount <= 0
    ) {
      setFlightsLoading(false)
      return
    }

    let cancelled = false

    async function loadFlights() {
      setFlightsLoading(true)
      setFlightsError(null)

      try {
        const [outbound, returning] = await Promise.all([
          fetchFlightOffers({
            destination_city_id: selectedCity!.id,
            origin_city: originCity,
            date: checkInDate,
            direction: 'outbound',
          }),
          fetchFlightOffers({
            destination_city_id: selectedCity!.id,
            origin_city: originCity,
            date: checkOutDate,
            direction: 'return',
          }),
        ])

        if (!cancelled) {
          setOutboundOffers(outbound)
          setReturnOffers(returning)

          const savedOutboundId = restoredDraft?.selectedOutboundId
          const savedReturnId = restoredDraft?.selectedReturnId

          setSelectedOutboundId(
            savedOutboundId &&
              outbound.some((offer) => offer.id === savedOutboundId)
              ? savedOutboundId
              : null,
          )

          setSelectedReturnId(
            savedReturnId &&
              returning.some((offer) => offer.id === savedReturnId)
              ? savedReturnId
              : null,
          )
        }
      } catch (error) {
        if (!cancelled) {
          setFlightsError(
            axios.isAxiosError(error)
              ? error.response?.data?.message ||
                  'Не удалось загрузить варианты авиабилетов.'
              : 'Ошибка при загрузке авиабилетов.',
          )
        }
      } finally {
        if (!cancelled) {
          setFlightsLoading(false)
        }
      }
    }

    void loadFlights()

    return () => {
      cancelled = true
    }
  }, [
    selectedCity,
    originCity,
    checkInDate,
    checkOutDate,
    dateValidationError,
    nightsCount,
    restoredDraft,
  ])

  const canContinue = Boolean(
    selectedCountry &&
      selectedCity &&
      selectedHotel &&
      selectedRoom &&
      nightsCount > 0 &&
      !dateValidationError &&
      !adultsValidationError &&
      !submitting,
  )

  const handleAdultsChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10)

    if (Number.isNaN(parsed)) {
      setAdultsCount(MIN_ADULTS)
      return
    }

    setAdultsCount(
      Math.min(MAX_ADULTS, Math.max(MIN_ADULTS, parsed)),
    )
  }

  const handleSaveTrip = async () => {
    if (!selectedCountry || !selectedCity || !selectedHotel || !selectedRoom) {
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    setRequiresAuth(false)
    setSavedTrip(null)

    try {
      const flightOfferIds = [
        selectedOutboundId,
        selectedReturnId,
      ].filter((id): id is number => id !== null)

      const trip = await createTrip({
        country_id: selectedCountry.id,
        city_id: selectedCity.id,
        hotel_id: selectedHotel.id,
        hotel_room_id: selectedRoom.id,
        start_date: checkInDate,
        end_date: checkOutDate,
        adults_count: adultsCount,
        ...(flightOfferIds.length > 0
          ? {
              origin_city: originCity,
              flight_offer_ids: flightOfferIds,
            }
          : {}),
      })

      setSavedTrip(trip)
      sessionStorage.removeItem(TRIP_DRAFT_KEY)
      navigate('/profile')
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          const draft: TripBuilderDraft = {
            countrySlug,
            citySlug,
            selectedHotelId,
            selectedRoomId,
            checkInDate,
            checkOutDate,
            adultsCount,
            originCity,
            selectedOutboundId,
            selectedReturnId,
          }

          sessionStorage.setItem(TRIP_DRAFT_KEY, JSON.stringify(draft))

          setRequiresAuth(true)
          setSubmitError('Чтобы сохранить путешествие, войдите в аккаунт.')
          return
        }

        const validationErrors = error.response?.data?.errors as
          | Record<string, string[]>
          | undefined

        if (validationErrors) {
          const firstError = Object.values(validationErrors).flat()[0]
          setSubmitError(firstError || 'Ошибка валидации данных.')
          return
        }

        setSubmitError(
          error.response?.data?.message ||
            'Не удалось сохранить путешествие.',
        )
        return
      }

      setSubmitError('Непредвиденная ошибка при сохранении.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!countrySlug || !citySlug) {
    return (
      <div className="min-h-screen bg-[#f6f3e9]">
        <Header />

        <main className="mx-auto min-h-[65vh] max-w-3xl px-4 py-12 text-[#153f3d]">
          <h1 className="text-2xl font-bold">Направление не выбрано</h1>

          <p className="mt-2 text-sm text-[#64857b]">
            Сначала выберите страну и город в каталоге направлений.
          </p>

          <BackButton
            to="/#destinations"
            label="Перейти ко всем направлениям"
          />
        </main>

        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f3e9]">
      <Header />

      <main className="min-h-[65vh] bg-[#f6f3e9] px-4 py-8 text-[#153f3d]">
        <div className="mx-auto max-w-5xl">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64857b]">
                Конструктор путешествий
              </p>

              <h1 className="mt-1 text-3xl font-bold">
                {selectedCountry && selectedCity
                  ? `${selectedCountry.name}, ${selectedCity.name}`
                  : 'Настройка поездки'}
              </h1>

              <p className="mt-2 text-sm text-[#64857b]">
                Все цены отображаются в рублях.
              </p>
            </div>

            <Link
              to="/#destinations"
              className="text-sm font-medium text-[#64857b] underline underline-offset-4 hover:text-[#153f3d]"
            >
              Изменить направление
            </Link>
          </header>

          <div className="space-y-6">
            <section className="rounded-2xl border border-[#153f3d]/15 bg-white p-6">
              <h2 className="text-lg font-semibold">1. Проживание</h2>

              {hotelsLoading ? (
                <p className="mt-3 text-sm text-[#64857b]">
                  Загрузка отелей...
                </p>
              ) : hotelsError ? (
                <p className="mt-3 text-sm text-[#ef8067]">
                  {hotelsError}
                </p>
              ) : hotels.length === 0 ? (
                <p className="mt-3 text-sm text-[#64857b]">
                  В выбранном городе пока нет активных отелей.
                </p>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {hotels.map((hotel) => {
                    const isSelected = hotel.id === selectedHotelId

                    return (
                      <button
                        key={hotel.id}
                        type="button"
                        onClick={() => {
                          setSelectedHotelId(hotel.id)
                          setSelectedRoomId(null)
                        }}
                        className={`rounded-xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-[#153f3d] bg-[#dcefe8]'
                            : 'border-[#153f3d]/15 bg-[#f6f3e9]/60 hover:border-[#64857b]'
                        }`}
                      >
                        <div className="font-semibold">{hotel.name}</div>

                        {hotel.address && (
                          <div className="mt-1 text-xs text-[#64857b]">
                            {hotel.address}
                          </div>
                        )}

                        {hotel.rating && (
                          <div className="mt-2 text-xs font-medium">
                            Рейтинг: {hotel.rating}
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}

              {selectedHotel && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold">
                    Категория номера в отеле «{selectedHotel.name}»
                  </h3>

                  {availableRooms.length === 0 ? (
                    <p className="mt-2 text-sm text-[#64857b]">
                      Нет доступных категорий номеров.
                    </p>
                  ) : (
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      {availableRooms.map((room) => {
                        const isSelected = room.id === selectedRoomId
                        const roomPriceEur =
                          Number.parseFloat(room.price_per_night_eur) || 0
                        const exceedsGuests = adultsCount > room.max_guests

                        return (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => setSelectedRoomId(room.id)}
                            className={`rounded-xl border p-4 text-left transition ${
                              isSelected
                                ? 'border-[#153f3d] bg-[#dcefe8]'
                                : 'border-[#153f3d]/15 bg-[#f6f3e9]/60 hover:border-[#64857b]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold">
                                {room.room_type.name}
                              </span>

                              <span className="text-xs text-[#64857b]">
                                до {room.max_guests} гостей
                              </span>
                            </div>

                            <div className="mt-2 text-sm font-medium">
                              {formatRub(roomPriceEur)} / ночь
                            </div>

                            {exceedsGuests && (
                              <div className="mt-2 text-xs text-[#ef8067]">
                                Не подходит для {adultsCount} взрослых
                              </div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#153f3d]/15 bg-white p-6">
              <h2 className="text-lg font-semibold">
                2. Параметры путешествия
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className="block text-sm font-medium">
                  Дата заезда

                  <input
                    type="date"
                    value={checkInDate}
                    onChange={(event) => setCheckInDate(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#153f3d]/25 bg-[#f6f3e9]/50 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block text-sm font-medium">
                  Дата выезда

                  <input
                    type="date"
                    value={checkOutDate}
                    onChange={(event) => setCheckOutDate(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#153f3d]/25 bg-[#f6f3e9]/50 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block text-sm font-medium">
                  Взрослых (1–10)

                  <input
                    type="number"
                    min={MIN_ADULTS}
                    max={MAX_ADULTS}
                    value={adultsCount}
                    onChange={(event) => handleAdultsChange(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#153f3d]/25 bg-[#f6f3e9]/50 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              {dateValidationError && (
                <p className="mt-3 text-sm text-[#ef8067]">
                  {dateValidationError}
                </p>
              )}

              {adultsValidationError && (
                <p className="mt-2 text-sm text-[#ef8067]">
                  {adultsValidationError}
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#153f3d]/15 bg-white p-6">
              <div>
                <h2 className="text-lg font-semibold">3. Авиабилеты</h2>

                <p className="mt-1 text-sm text-[#64857b]">
                  Авиабилеты необязательны. Можно выбрать перелёт в одну
                  сторону, туда и обратно или пропустить этот шаг.
                </p>
              </div>

              <div className="mt-4 max-w-md">
                <label className="block text-sm font-medium">
                  Город вылета

                  <select
                    value={originCity}
                    onChange={(event) => setOriginCity(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#153f3d]/25 bg-[#f6f3e9]/50 px-3 py-2 text-sm"
                  >
                    <option value="">Не выбирать авиабилеты</option>

                    {DEPARTURE_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {!originCity ? (
                <p className="mt-4 rounded-xl bg-[#f6f3e9] p-4 text-sm text-[#64857b]">
                  Авиабилеты не выбраны. Их стоимость не будет включена в
                  путешествие.
                </p>
              ) : !selectedCity || nightsCount <= 0 || dateValidationError ? (
                <p className="mt-4 rounded-xl bg-[#f6f3e9] p-4 text-sm text-[#64857b]">
                  Укажите корректные даты заезда и выезда, чтобы увидеть
                  доступные рейсы.
                </p>
              ) : flightsLoading ? (
                <p className="mt-4 text-sm text-[#64857b]">
                  Загружаем доступные рейсы...
                </p>
              ) : flightsError ? (
                <p className="mt-4 rounded-xl bg-[#ef8067]/10 p-4 text-sm text-[#ef8067]">
                  {flightsError}
                </p>
              ) : (
                <div className="mt-6 space-y-6">
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">Перелёт туда</h3>

                      {selectedOutboundId && (
                        <button
                          type="button"
                          onClick={() => setSelectedOutboundId(null)}
                          className="text-xs text-[#64857b] underline"
                        >
                          Снять выбор
                        </button>
                      )}
                    </div>

                    {outboundOffers.length === 0 ? (
                      <p className="rounded-xl bg-[#f6f3e9] p-4 text-sm text-[#64857b]">
                        Для выбранной даты рейсы туда не найдены.
                      </p>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-3">
                        {outboundOffers.map((offer) => (
                          <FlightOfferCard
                            key={offer.id}
                            offer={offer}
                            selected={selectedOutboundId === offer.id}
                            onSelect={() =>
                              setSelectedOutboundId(
                                selectedOutboundId === offer.id
                                  ? null
                                  : offer.id,
                              )
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">Перелёт обратно</h3>

                      {selectedReturnId && (
                        <button
                          type="button"
                          onClick={() => setSelectedReturnId(null)}
                          className="text-xs text-[#64857b] underline"
                        >
                          Снять выбор
                        </button>
                      )}
                    </div>

                    {returnOffers.length === 0 ? (
                      <p className="rounded-xl bg-[#f6f3e9] p-4 text-sm text-[#64857b]">
                        Для выбранной даты обратные рейсы не найдены.
                      </p>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-3">
                        {returnOffers.map((offer) => (
                          <FlightOfferCard
                            key={offer.id}
                            offer={offer}
                            selected={selectedReturnId === offer.id}
                            onSelect={() =>
                              setSelectedReturnId(
                                selectedReturnId === offer.id
                                  ? null
                                  : offer.id,
                              )
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#153f3d]/15 bg-white p-6">
              <h2 className="text-lg font-semibold">4. Расчёт и итог</h2>

              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[#64857b]">Направление</dt>
                  <dd className="font-medium">
                    {selectedCountry && selectedCity
                      ? `${selectedCountry.name}, ${selectedCity.name}`
                      : `${countrySlug}, ${citySlug}`}
                  </dd>
                </div>

                <div>
                  <dt className="text-[#64857b]">Отель и номер</dt>
                  <dd className="font-medium">
                    {selectedHotel && selectedRoom
                      ? `${selectedHotel.name} — ${selectedRoom.room_type.name}`
                      : 'Не выбрано'}
                  </dd>
                </div>

                <div>
                  <dt className="text-[#64857b]">Даты и гости</dt>
                  <dd className="font-medium">
                    {checkInDate && checkOutDate
                      ? `${checkInDate} → ${checkOutDate} · ${adultsCount} взр.`
                      : `${adultsCount} взр.`}
                  </dd>
                </div>

                <div>
                  <dt className="text-[#64857b]">Количество ночей</dt>
                  <dd className="font-medium">{nightsCount}</dd>
                </div>

                <div>
                  <dt className="text-[#64857b]">Проживание</dt>
                  <dd className="font-medium">
                    {selectedRoom && nightsCount > 0
                      ? formatRub(hotelTotalEur)
                      : '—'}
                  </dd>
                </div>

                <div>
                  <dt className="text-[#64857b]">Авиабилеты</dt>
                  <dd className="font-medium">
                    {flightsTotalEur > 0
                      ? formatRub(flightsTotalEur)
                      : 'Не выбраны'}
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-[#64857b]">Общая стоимость</dt>
                  <dd className="mt-1 text-2xl font-bold text-[#153f3d]">
                    {nightsCount > 0 && selectedRoom
                      ? formatRub(totalPriceEur)
                      : '—'}
                  </dd>
                </div>
              </dl>

              {submitError && (
                <div className="mt-4 rounded-xl border border-[#ef8067]/40 bg-[#ef8067]/10 p-3 text-sm text-[#153f3d]">
                  <p className="font-medium text-[#ef8067]">
                    {submitError}
                  </p>

                  {requiresAuth && (
                    <Link
                      to="/login"
                      state={{
                        from: `${location.pathname}${location.search}`,
                      }}
                      className="mt-4 inline-flex items-center justify-center rounded-full bg-[#ef8067] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#dc6b53]"
                    >
                      Перейти ко входу
                    </Link>
                  )}
                </div>
              )}

              {savedTrip && (
                <div className="mt-4 rounded-xl border border-[#153f3d]/20 bg-[#dcefe8] p-4 text-sm">
                  <p className="font-bold text-[#153f3d]">
                    Путешествие #{savedTrip.id} сохранено
                  </p>

                  <p className="mt-1 text-xs text-[#64857b]">
                    Статус: {savedTrip.status} · Итого:{' '}
                    {formatRub(
                      Number.parseFloat(savedTrip.total_price_eur) || 0,
                    )}
                  </p>

                  <p className="mt-1 text-xs text-[#64857b]">
                    Выбранных авиабилетов:{' '}
                    {savedTrip.flights?.length ??
                      [selectedOutboundId, selectedReturnId].filter(
                        (id) => id !== null,
                      ).length}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#153f3d]/10 pt-4">
                <span className="text-xs text-[#64857b]">
                  Поездка будет сохранена в вашем аккаунте.
                </span>

                <button
                  type="button"
                  disabled={!canContinue}
                  onClick={handleSaveTrip}
                  className="rounded-xl bg-[#153f3d] px-5 py-2.5 text-sm font-semibold text-[#f6f3e9] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? 'Сохраняем...' : 'Продолжить'}
                </button>
              </div>
            </section>
          </div>

          <BackButton
            to={backToHotelsUrl}
            label="Вернуться к отелям"
          />
        </div>
      </main>

      <Footer />
    </div>
  )
}

interface FlightOfferCardProps {
  offer: FlightOffer
  selected: boolean
  onSelect: () => void
}

function FlightOfferCard({
  offer,
  selected,
  onSelect,
}: FlightOfferCardProps) {
  const price = Number.parseFloat(offer.price_eur) || 0

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-xl border p-4 text-left transition ${
        selected
          ? 'border-[#153f3d] bg-[#dcefe8] ring-1 ring-[#153f3d]'
          : 'border-[#153f3d]/15 bg-[#f6f3e9]/60 hover:border-[#64857b]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{offer.airline}</p>
          <p className="mt-0.5 text-xs text-[#64857b]">
            {offer.flight_number}
          </p>
        </div>

        <span className="text-sm font-bold">{formatRub(price)}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-[#64857b]">Отправление</p>
          <p className="mt-1 text-sm font-semibold">
            {offer.origin_city}
          </p>
          <p className="text-xs text-[#64857b]">
            {offer.origin_airport}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#64857b]">Прибытие</p>
          <p className="mt-1 text-sm font-semibold">
            {offer.destination_city}
          </p>
          <p className="text-xs text-[#64857b]">
            {offer.destination_airport}
          </p>
        </div>
      </div>

      <div className="mt-3 border-t border-[#153f3d]/10 pt-3">
        <p className="text-xs text-[#64857b]">
          {formatFlightDate(offer.departure_at)}
        </p>

        <p className="mt-1 text-xs text-[#64857b]">
          В пути: {formatDuration(offer.duration_minutes)}
        </p>
      </div>

      <div className="mt-3 text-xs font-semibold">
        {selected ? '✓ Рейс выбран' : 'Выбрать рейс'}
      </div>
    </button>
  )
}

export default TripBuilderPage