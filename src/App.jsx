import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ConfigBanner from './components/ConfigBanner'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import Book from './pages/Book'
import Confirmation from './pages/Confirmation'
import Home from './pages/Home'
import MyReservations from './pages/MyReservations'
import Tables from './pages/Tables'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminLogin from './pages/admin/AdminLogin'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ConfigBanner />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="tables" element={<Tables />} />
            <Route path="book" element={<Book />} />
            <Route path="confirmation/:id" element={<Confirmation />} />
            <Route path="my-reservations" element={<MyReservations />} />
          </Route>

          <Route path="admin" element={<AdminLogin />} />
          <Route
            path="admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
