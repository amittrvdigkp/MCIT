import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Enquiries from './pages/Enquiries'
import Courses from './pages/Courses'
import Admissions from './pages/Admissions'
import Fees from './pages/Fees'
import Stock from './pages/Stock'
import Certificates from './pages/Certificates'
import IDCards from './pages/IDCards'
import AdminPanel from './pages/AdminPanel'
import Reports from './pages/Reports'
import Tasks from './pages/Tasks'
import Batches from './pages/Batches'
import Branches from './pages/Branches'
import Faculty from './pages/Faculty'
import Attendance from './pages/Attendance'
import { Toaster } from 'sonner'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="courses" element={<Courses />} />
            <Route path="admissions" element={<Admissions />} />
            <Route path="fees" element={<Fees />} />
            <Route path="stock" element={<Stock />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="idcards" element={<IDCards />} />
            <Route path="admin" element={<AdminPanel />} />
            <Route path="reports" element={<Reports />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="batches" element={<Batches />} />
            <Route path="branches" element={<Branches />} />
            <Route path="faculty" element={<Faculty />} />
            <Route path="attendance" element={<Attendance />} />
          </Route>
        </Routes>
        <Toaster />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
