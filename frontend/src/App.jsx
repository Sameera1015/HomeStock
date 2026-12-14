import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import WorkspaceLayout from './components/WorkspaceLayout.jsx'
import { StockProvider } from './context/StockContext.jsx'
import AddItem from './pages/AddItem.jsx'
import Dashboard from './pages/Dashboard.jsx'
import History from './pages/History.jsx'
import Household from './pages/Household.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Stock from './pages/Stock.jsx'
import ProfileSettings from './pages/ProfileSettings.jsx'
import { ToastProvider } from './components/ToastProvider.jsx'
import { getCurrentUserProfile } from './utils/userProfile.js'
import { getAuthToken } from './utils/api.js'
import './App.css'

function ProtectedWorkspace() {
  return getCurrentUserProfile() && getAuthToken() ? <Outlet /> : <Navigate to="/login" replace />
}

function RootRedirect() {
  return getCurrentUserProfile() && getAuthToken()
    ? <Navigate to="/dashboard" replace />
    : <Navigate to="/login" replace />
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <StockProvider>
          <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedWorkspace />}>
            <Route element={<WorkspaceLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/inventory" element={<Stock />} />
            <Route path="/add-item" element={<AddItem key="add-item" />} />
            <Route path="/edit-item/:itemId" element={<AddItem key="edit-item" />} />
            <Route path="/household" element={<Household />} />
            <Route path="/history" element={<History />} />
            <Route path="/profile" element={<ProfileSettings />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to={getCurrentUserProfile() && getAuthToken() ? '/dashboard' : '/login'} replace />} />
          </Routes>
        </StockProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
