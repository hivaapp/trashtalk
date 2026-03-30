import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ToastContainer from './components/ToastContainer'
import { UserProvider } from './context/UserContext'
import { QueueProvider } from './context/QueueContext'
import { CallProvider } from './context/CallContext'
import { StatsProvider } from './context/StatsContext'
import './index.css'
import App from './App.tsx'
import Dashboard from './pages/Dashboard.tsx'
import HomeTab from './pages/HomeTab.tsx'
import HistoryTab from './pages/HistoryTab.tsx'
import AccountTab from './pages/AccountTab.tsx'
import ActiveCall from './pages/ActiveCall.tsx'
import ProtectedRoute from './guards/ProtectedRoute.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <UserProvider>
        <ToastProvider>
          <StatsProvider>
            <QueueProvider>
              <CallProvider>
                <BrowserRouter>
                  <Routes>
                    <Route path="/" element={<App />} />
                    
                    {/* Protected Routes */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="/dashboard" element={<Dashboard />}>
                        <Route index element={<HomeTab />} />
                        <Route path="history" element={<HistoryTab />} />
                        <Route path="account" element={<AccountTab />} />
                      </Route>
                      <Route path="/call/*" element={<ActiveCall />} />
                    </Route>
                  </Routes>
                  <ToastContainer />
                </BrowserRouter>
              </CallProvider>
            </QueueProvider>
          </StatsProvider>
        </ToastProvider>
      </UserProvider>
    </AuthProvider>
  </StrictMode>,
)
