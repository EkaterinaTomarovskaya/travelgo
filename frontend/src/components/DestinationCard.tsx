
import { ArrowRight } from 'lucide-react'

export interface Destination {
  name: string
  description: string
  image: string
  price: string
}

interface DestinationCardProps {
  destination: Destination
}

function DestinationCard({ destination }: DestinationCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-64 overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-sm font-bold">
          {destination.price}
        </span>
      </div>

      <div className="p-6">
        <h3 className="text-2xl font-bold">{destination.name}</h3>
        <p className="mt-2 text-sm text-slate-500">
          {destination.description}
        </p>
        <a
          href="#how"
          className="mt-5 inline-flex items-center gap-2 font-bold text-teal-700"
        >
          Исследовать <ArrowRight size={17} />
        </a>
      </div>
    </article>
  )
}

export default DestinationCard
