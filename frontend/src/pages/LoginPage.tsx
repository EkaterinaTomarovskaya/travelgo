import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react'
import axios from 'axios'

import { login, getCurrentUser } from '../services/authService'
import { useAuth } from '../contexts/AuthContext'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { refreshUser } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login({ email, password })
      await refreshUser()

      const currentUser = await getCurrentUser()

      const from = (location.state as { from?: string } | null)?.from

      const destination =
        currentUser.role === 'admin'
          ? '/admin'
          : from?.startsWith('/') && !from.startsWith('//')
            ? from
            : '/profile'

      navigate(destination, { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const validationErrors = err.response?.data?.errors

        if (validationErrors) {
          setError(Object.values(validationErrors).flat().join(' '))
        } else {
          setError(err.response?.data?.message || 'Не удалось войти.')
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
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold"
        >
          <Compass size={25} />
          <span className="text-xl tracking-tight">travelgo</span>
        </Link>

        <div className="grid min-h-[calc(100vh-100px)] items-center gap-12 py-12 lg:grid-cols-2">
          <section className="mx-auto w-full max-w-md">
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-2 text-sm text-[#64857b] hover:text-[#153f3d]"
            >
              <ArrowLeft size={16} />
              На главную
            </Link>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e47c62]">
              WELCOME BACK
            </p>

            <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
              С возвращением!
            </h1>

            <p className="mt-4 leading-7 text-[#64857b]">
              Войди в аккаунт и продолжи планировать свои путешествия.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold"
                >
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
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold"
                >
                  Пароль
                </label>

                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введи пароль"
                  className="w-full rounded-2xl border border-[#dce5dc] bg-white px-5 py-4 outline-none transition focus:border-[#153f3d]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#153f3d] px-6 py-4 font-bold text-white transition hover:bg-[#245b55] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Входим...' : 'Войти'}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#64857b]">
              Ещё нет аккаунта?{' '}
              <Link
                to="/register"
                className="font-bold text-[#153f3d] underline underline-offset-4"
              >
                Зарегистрироваться
              </Link>
            </p>
          </section>

          <section className="relative hidden min-h-[680px] overflow-hidden rounded-[2rem] bg-[#dcefe8] lg:block">
            <img
              src="/images/hero/place.avif"
              alt="Путешествие по красивым местам"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#102f2d]/80 via-transparent to-transparent" />

            <div className="absolute bottom-12 left-10 right-10 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.25em]">
                YOUR NEXT ADVENTURE
              </p>

              <h2 className="mt-4 max-w-lg text-5xl font-black leading-tight">
                Следующая история начинается здесь.
              </h2>

              <p className="mt-5 max-w-md text-white/80">
                Твои маршруты, твои впечатления, твой TravelGo.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default LoginPage