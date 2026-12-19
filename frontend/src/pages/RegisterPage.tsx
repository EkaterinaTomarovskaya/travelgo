
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react'
import axios from 'axios'
import { register } from '../services/authService'
import { useAuth } from '../contexts/AuthContext'

function RegisterPage() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await register({
  name,
  email,
  password,
  password_confirmation: passwordConfirmation,
})

await refreshUser()
navigate('/')
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const validationErrors = err.response?.data?.errors

        if (validationErrors) {
          setError(Object.values(validationErrors).flat().join(' '))
        } else {
          setError(err.response?.data?.message || 'Не удалось зарегистрироваться.')
        }
      } else {
        setError('Произошла непредвиденная ошибка.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f3e9] px-5 py-8 text-[#153f3d]">
      <div className="mx-auto max-w-[1440px]">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold">
          <Compass size={25} />
          <span className="text-xl tracking-tight">travelgo</span>
        </Link>

        <div className="grid min-h-[calc(100vh-100px)] items-center gap-12 py-12 lg:grid-cols-2">
          <section className="mx-auto w-full max-w-md">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-[#64857b] hover:text-[#153f3d]">
              <ArrowLeft size={16} />
              На главную
            </Link>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e47c62]">
              YOUR JOURNEY STARTS HERE
            </p>

            <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
              Создай свой аккаунт
            </h1>

            <p className="mt-4 leading-7 text-[#64857b]">
              Регистрируйся, сохраняй маршруты и создавай путешествия своей мечты.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-bold">
                  Имя
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Как тебя зовут?"
                  className="w-full rounded-2xl border border-[#dce5dc] bg-white px-5 py-4 outline-none transition focus:border-[#153f3d]"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-bold">
                  Электронная почта
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@mail.com"
                  className="w-full rounded-2xl border border-[#dce5dc] bg-white px-5 py-4 outline-none transition focus:border-[#153f3d]"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-bold">
                  Пароль
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 8 символов"
                  className="w-full rounded-2xl border border-[#dce5dc] bg-white px-5 py-4 outline-none transition focus:border-[#153f3d]"
                />
              </div>

              <div>
                <label htmlFor="passwordConfirmation" className="mb-2 block text-sm font-bold">
                  Повтори пароль
                </label>
                <input
                  id="passwordConfirmation"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  placeholder="Повтори пароль"
                  className="w-full rounded-2xl border border-[#dce5dc] bg-white px-5 py-4 outline-none transition focus:border-[#153f3d]"
                />
              </div>

              {error && (
                <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#153f3d] px-6 py-4 font-bold text-white transition hover:bg-[#245b55] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#64857b]">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="font-bold text-[#153f3d] underline underline-offset-4">
                Войти
              </Link>
            </p>
          </section>

          <section className="relative hidden min-h-[680px] overflow-hidden rounded-[2rem] bg-[#dcefe8] lg:block">
            <img
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200"
              alt="Красивое озеро среди гор"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102f2d]/80 via-transparent to-transparent" />

            <div className="absolute bottom-12 left-10 right-10 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.25em]">
                DISCOVER MORE
              </p>
              <h2 className="mt-4 max-w-lg text-5xl font-black leading-tight">
                Мир больше, чем твои привычные маршруты.
              </h2>
              <p className="mt-5 max-w-md text-white/80">
                Создавай собственные путешествия вместе с TravelGo.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default RegisterPage
