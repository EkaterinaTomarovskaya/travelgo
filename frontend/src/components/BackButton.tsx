
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

interface BackButtonProps {
  to: string
  label?: string
}

function BackButton({ to, label = 'Назад' }: BackButtonProps) {
  return (
    <Link
      to={to}
      className="
        mt-8 inline-flex min-w-[190px] items-center justify-center gap-2
        rounded-full border border-[#153f3d]/30
        bg-transparent px-6 py-3
        text-sm font-semibold text-[#153f3d]
        transition-all duration-300
        hover:border-[#153f3d]
        hover:bg-[#dcefe8]
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#ef8067]
      "
    >
      <ArrowLeft size={17} strokeWidth={1.8} />
      {label}
    </Link>
  )
}

export default BackButton
