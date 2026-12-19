
import { Globe2, Camera, Send } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-[#f6f3e9] px-5 py-10 md:px-10">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 border-b border-[#d9d7ca] pb-8">
        <div>
          <div className="flex items-center gap-2 text-2xl font-black text-[#153f3d]">
            <Globe2 size={26} />
            travelgo<span className="text-[#ef8067]">.</span>
          </div>
          <p className="mt-2 text-sm text-[#75857c]">
            Открой мир по-своему.
          </p>
        </div>

        <div className="flex gap-3">
          <a href="#top" aria-label="Instagram" className="rounded-full border border-[#d9d7ca] p-3">
            <Camera size={18} />
          </a>
          <a href="#top" aria-label="Telegram" className="rounded-full border border-[#d9d7ca] p-3">
            <Send size={18} />
          </a>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-3 pt-6 text-xs text-[#879087]">
        <span>© 2026 TravelGo. Учебный проект.</span>
        <span>MADE FOR YOUR NEXT ADVENTURE</span>
      </div>
    </footer>
  )
}

export default Footer
