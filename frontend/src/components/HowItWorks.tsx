
import { ArrowUpRight, Compass, Hotel, Plane, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const features = [
  {
    number: '01',
    icon: Compass,
    title: 'Выбери направление',
    text: 'Укажи страну и город, в котором хочешь провести путешествие.',
  },
  {
    number: '02',
    icon: Hotel,
    title: 'Подбери отель',
    text: 'Выбери отель и подходящую категорию номера с учётом гостей.',
  },
  {
    number: '03',
    icon: Plane,
    title: 'Добавь перелёт',
    text: 'Подбери авиабилеты туда и обратно или пропусти этот шаг.',
  },
  {
    number: '04',
    icon: Wallet,
    title: 'Рассчитай бюджет',
    text: 'Посмотри общую стоимость, сохрани путешествие и отправь заявку.',
  },
]

function HowItWorks() {
  const navigate = useNavigate()

  return (
    <section
      id="how"
      className="bg-[#153f3d] px-5 py-24 text-[#f6f3e9] md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9ef8b]">
              NOT JUST A TOUR
            </p>

            <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-tight md:text-7xl">
              Ты —
              <br />
              автор
              <br />
              своего
              <br />
              <span className="text-[#ef8067]">путешествия.</span>
            </h2>

            <p className="mt-7 max-w-sm leading-7 text-white/65">
              Готовые туры могут вдохновить. Но только ты решаешь, куда
              отправиться, где остановиться и каким будет бюджет твоей поездки.
            </p>

            <button
              type="button"
              onClick={() => navigate('/destinations')}
              className="mt-8 flex items-center gap-3 rounded-full bg-[#d9ef8b] px-6 py-4 font-bold text-[#153f3d] transition hover:bg-[#c8e66c]"
            >
              Выбрать направление
              <ArrowUpRight size={19} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {features.map(({ number, icon: Icon, title, text }) => (
              <article
                key={number}
                className="rounded-3xl border border-white/15 p-7 transition hover:bg-white/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#d9ef8b]">
                    {number} / 04
                  </span>
                  <Icon size={27} strokeWidth={1.5} />
                </div>

                <h3 className="mt-12 text-2xl font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/60">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
