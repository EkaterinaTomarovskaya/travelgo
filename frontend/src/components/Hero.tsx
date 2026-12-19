
import { ArrowDownRight, ArrowUpRight, Sparkles } from 'lucide-react'

function Hero() {
  return (
    <section className="px-5 pt-12 md:px-10 md:pt-20">
      <div className="mx-auto max-w-[1440px]">

        <div className="grid gap-8 md:grid-cols-[1.15fr_0.85fr] md:items-end">
          <div>
            <div className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#66817a]">
              <Sparkles size={15} />
              Your journey, your story
            </div>

            <h1 className="text-[clamp(3.5rem,8vw,7.8rem)] font-black leading-[0.88] tracking-[-0.075em] text-[#153f3d]">
              МИР
              <br />
              БЕЗ
              <span className="text-[#ef8067]"> ГРАНИЦ</span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-7 text-[#657872] md:text-lg">
              Не просто выбирай направление.
              Создай путешествие, которое будет
              отражать именно тебя.
            </p>
          </div>

          <div className="flex flex-col items-start gap-5 md:items-end md:pb-3">
            <div className="max-w-sm text-sm leading-6 text-[#657872] md:text-right">
              Открывай новые города, соединяй страны,
              выбирай отели и создавай собственные
              маршруты без готовых ограничений.
            </div>

            <a
              href="#destinations"
              className="flex items-center gap-3 rounded-full bg-[#d9ef8b] px-6 py-4 text-sm font-bold text-[#153f3d] transition hover:rotate-[-2deg] hover:bg-[#c8e66c]"
            >
              Найти своё направление
              <ArrowUpRight size={19} />
            </a>

            <span className="text-xs font-semibold tracking-widest text-[#9a9d8b]">
              EXPLORE MORE · LIVE MORE
            </span>
          </div>
        </div>

        <div className="relative mt-12">
          <div className="h-[360px] overflow-hidden rounded-[2rem] md:h-[570px]">
            <img
              src="/images/hero/place.avif"
              alt="Пейзаж для путешествия"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="absolute left-5 top-5 rounded-full bg-[#f6f3e9] px-4 py-2 text-xs font-bold text-[#153f3d] md:left-8 md:top-8">
            № 001 — THE WORLD IS YOURS
          </div>

          <div className="absolute -bottom-8 right-5 grid w-[85%] grid-cols-3 gap-2 md:right-10 md:w-[490px] md:gap-3">
            <div className="rotate-[-3deg] rounded-2xl bg-white p-1.5 shadow-xl">
              <img
                src="/images/hero/place-2.avif"
                alt="Пейзаж побережья"
                className="h-20 w-full rounded-xl object-cover md:h-32"
              />
              <p className="px-1 py-2 text-[10px] font-bold text-[#153f3d] md:text-xs">
                FIND YOUR PLACE
              </p>
            </div>

            <div className="translate-y-[-12px] rotate-[2deg] rounded-2xl bg-white p-1.5 shadow-xl">
              <img
                src="/images/hero/place-3.avif"
                alt="Горный пейзаж"
                className="h-20 w-full rounded-xl object-cover md:h-32"
              />
              <p className="px-1 py-2 text-[10px] font-bold text-[#153f3d] md:text-xs">
                TAKE THE ROAD
              </p>
            </div>

            <div className="rotate-[-2deg] rounded-2xl bg-[#d9ef8b] p-1.5 shadow-xl">
              <img
                src="/images/hero/place-1.avif"
                alt="Путешествие"
                className="h-20 w-full rounded-xl object-cover md:h-32"
              />
              <p className="px-1 py-2 text-[10px] font-bold text-[#153f3d] md:text-xs">
                LIVE THE MOMENT
              </p>
            </div>
          </div>

          <div className="absolute bottom-5 left-5 hidden items-center gap-2 text-white md:flex">
            <ArrowDownRight size={24} />
            <span className="text-xs font-bold uppercase tracking-widest">
              Scroll to explore
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
