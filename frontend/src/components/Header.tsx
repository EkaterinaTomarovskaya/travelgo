
import { ArrowUpRight, Globe2, Menu, LogOut, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function Header() {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/')
    } catch {
      // Состояние пользователя очищается в AuthContext.
    }
  }

  return (
    <header className="bg-[#f6f3e9] px-5 pt-4 md:px-10">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between border-b border-[#d9d7ca] pb-4">
        <Link to="/" className="flex items-center gap-2">
          <Globe2 size={29} strokeWidth={1.7} />
          <span className="text-2xl font-black tracking-tight">
            travelgo<span className="text-[#ef8067]">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-9 text-sm font-medium md:flex">
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {loading ? (
            <span className="text-sm text-[#64857b]">Загрузка...</span>
          ) : user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full border border-transparent px-3 py-1.5 text-sm font-semibold transition hover:border-[#d9d7ca] hover:bg-white/70"
              >
                <UserRound size={18} />
                <span>{user.name}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-semibold transition hover:text-[#ef8067]"
              >
                <LogOut size={17} />
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold transition hover:text-[#ef8067]"
              >
                Войти
              </Link>

              <Link
                to="/register"
                className="rounded-full border border-[#153f3d] px-5 py-3 text-sm font-semibold transition hover:bg-[#dcefe8]"
              >
                Регистрация
              </Link>
            </>
          )}

          <a
            href="/#destinations"
            className="flex items-center gap-2 rounded-full bg-[#153f3d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ef8067]"
            >
            Начать путешествие
            <ArrowUpRight size={16} />
            </a>
        </div>

        <Link
          to={user ? '/profile' : '/login'}
          className="md:hidden"
          aria-label="Профиль"
        >
          <Menu />
        </Link>
      </div>
    </header>
  )
}

export default Header
