import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import './App.css'

// Store
import { useAuthStore } from '@store/authStore'

// Components
import ProtectedRoute from '@components/common/ProtectedRoute'
import MainLayout from '@components/layout/MainLayout'

// Pages
import Login from '@pages/auth/Login'
import Register from '@pages/auth/Register'
import Dashboard from '@pages/dashboard/Dashboard'

function App() {
  const { checkAuth, isAuthenticated } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        } />
        <Route path="/register" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
        } />

        {/* Protected Routes with Layout */}
        <Route element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Placeholder routes for future modules */}
          <Route path="/articles" element={<div className="p-4"><h3>Articles Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/families" element={<div className="p-4"><h3>Families Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/clients" element={<div className="p-4"><h3>Clients Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/warehouses" element={<div className="p-4"><h3>Warehouses Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/locations" element={<div className="p-4"><h3>Locations Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/stock" element={<div className="p-4"><h3>Stock Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/lots" element={<div className="p-4"><h3>Lots Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/delivery-notes" element={<div className="p-4"><h3>Delivery Notes Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/deposits" element={<div className="p-4"><h3>Deposits Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/invoices" element={<div className="p-4"><h3>Invoices Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/users" element={<div className="p-4"><h3>Users Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/settings" element={<div className="p-4"><h3>Settings Module</h3><p className="text-muted">Coming soon...</p></div>} />
          <Route path="/profile" element={<div className="p-4"><h3>Profile</h3><p className="text-muted">Coming soon...</p></div>} />
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Unauthorized page */}
        <Route path="/unauthorized" element={
          <div className="container mt-5">
            <div className="text-center">
              <h1 className="display-4 text-danger">403</h1>
              <p className="lead">Unauthorized Access</p>
              <p className="text-muted">You don't have permission to access this resource.</p>
            </div>
          </div>
        } />

        {/* 404 page */}
        <Route path="*" element={
          <div className="container mt-5">
            <div className="text-center">
              <h1 className="display-4 text-warning">404</h1>
              <p className="lead">Page Not Found</p>
              <p className="text-muted">The page you're looking for doesn't exist.</p>
            </div>
          </div>
        } />
      </Routes>
    </div>
  )
}

export default App
