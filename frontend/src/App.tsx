import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider, useAuth } from './contexts/AuthContext'

import HomePage from './pages/HomePage'
import DestinationsPage from './pages/DestinationsPage'
import CountryPage from './pages/CountryPage'
import TripBuilderPage from './pages/TripBuilderPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CityPage from './pages/CityPage'
import ProfilePage from './pages/ProfilePage'
import AdminPage from './pages/AdminPage'

import ScrollToTop from './components/ScrollToTop'

function TripBuilderAccess() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f3e9] text-[#153f3d]">
        Загрузка...
      </main>
    )
  }

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  return <TripBuilderPage />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/destinations" element={<DestinationsPage />} />

          <Route path="/countries/:slug" element={<CountryPage />} />

          <Route
            path="/trip-builder"
            element={<TripBuilderAccess />}
          />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

          <Route path="/cities/:slug" element={<CityPage />} />

          <Route
            path="/countries/:countrySlug/cities/:citySlug"
            element={<CityPage />}
          />

          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App