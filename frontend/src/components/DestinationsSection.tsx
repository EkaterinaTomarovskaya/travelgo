
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCountries } from '../hooks/useCountries'

function getImageUrl(image: string | null): string | undefined {
  if (!image) return undefined

  if (image.startsWith('http')) {
    return image
  }

  return image.startsWith('/') ? image : `/${image}`
}

function DestinationsSection() {
  const { countries, loading, error } = useCountries()

  return (
    <section id="destinations" className="px-5 py-24 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ef8067]">
              THE WORLD IS WAITING
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight text-[#153f3d] md:text-6xl">
              Куда ведёт
              <br />
              твоё любопытство?
            </h2>
          </div>

          <p className="max-w-xs text-sm leading-6 text-[#75857c]">
            От прогулок по старинным улочкам до больших
            приключений на другом конце света.
          </p>
        </div>

        {loading && (
          <p className="py-12 text-center text-[#75857c]">
            Загружаем направления...
          </p>
        )}

        {error && (
          <p className="py-12 text-center text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && (
          <div className="grid gap-5 md:grid-cols-3">
            {countries.map((country, index) => {
              const imageUrl = getImageUrl(country.image)

              return (
                <Link
                  to={`/countries/${country.slug}`}
                  key={country.id}
                  className={`group relative min-h-[330px] overflow-hidden rounded-[1.7rem] bg-[#dce7dc] ${
                    index === 0 || index === 3 ? 'md:col-span-2' : ''
                  }`}
                >
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={country.name}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#102d2b]/85 via-[#102d2b]/10 to-[#102d2b]/10" />

                  <div className="absolute left-6 top-6 flex items-center gap-2">
                    <span className="rounded-full bg-[#d9ef8b] px-3 py-2 text-xs font-black text-[#153f3d]">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span className="rounded-full bg-white/90 px-3 py-2 text-[10px] font-bold tracking-wider text-[#153f3d]">
                      DESTINATION
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 md:p-8">
                    <div>
                      <h3 className="text-3xl font-black text-white md:text-4xl">
                        {country.name}
                      </h3>

                      <p className="mt-2 text-sm text-white/85">
                        {country.cities_count} городов для путешествия
                      </p>
                    </div>

                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#ef8067] text-white transition group-hover:rotate-45">
                      <ArrowUpRight size={22} />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d9d7ca] p-6">
          <p className="text-sm font-semibold text-[#657872]">
            {countries.length} стран. Сотни маршрутов. Бесконечно много вариантов.
          </p>

          <Link
            to="/destinations"
            className="text-sm font-bold text-[#153f3d]"
          >
            Исследовать мир ↗
          </Link>
        </div>
      </div>
    </section>
  )
}

export default DestinationsSection
