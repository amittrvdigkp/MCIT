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
import StockAllotment from './pages/StockAllotment'
import MyAllotments from './pages/MyAllotments'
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

function PermissionRoute({ children, permissions }: { children: React.ReactNode; permissions: string[] }) {
  const { user, loading, hasAnyPermission } = useAuth()

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!hasAnyPermission(permissions)) {
    return <Navigate to="/" replace />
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
            <Route path="enquiries" element={<PermissionRoute permissions={['enquiries:view']}><Enquiries /></PermissionRoute>} />
            <Route path="courses" element={<PermissionRoute permissions={['courses:view']}><Courses /></PermissionRoute>} />
            <Route path="admissions" element={<PermissionRoute permissions={['admissions:view']}><Admissions /></PermissionRoute>} />
            <Route path="fees" element={<PermissionRoute permissions={['fees:view']}><Fees /></PermissionRoute>} />
            <Route path="stock" element={<PermissionRoute permissions={['stock:view']}><Stock /></PermissionRoute>} />
            <Route path="stock-allotment" element={<PermissionRoute permissions={['stock:view']}><StockAllotment /></PermissionRoute>} />
            <Route path="my-allotments" element={<MyAllotments />} />
            <Route path="certificates" element={<PermissionRoute permissions={['certificates:view']}><Certificates /></PermissionRoute>} />
            <Route path="idcards" element={<PermissionRoute permissions={['idcards:view']}><IDCards /></PermissionRoute>} />
            <Route path="admin" element={<PermissionRoute permissions={['admin:view']}><AdminPanel /></PermissionRoute>} />
            <Route path="reports" element={<PermissionRoute permissions={['reports:view']}><Reports /></PermissionRoute>} />
            <Route path="tasks" element={<PermissionRoute permissions={['tasks:view']}><Tasks /></PermissionRoute>} />
            <Route path="batches" element={<PermissionRoute permissions={['batches:view']}><Batches /></PermissionRoute>} />
            <Route path="branches" element={<PermissionRoute permissions={['branches:view']}><Branches /></PermissionRoute>} />
            <Route path="faculty" element={<PermissionRoute permissions={['faculty:view']}><Faculty /></PermissionRoute>} />
            <Route path="attendance" element={<PermissionRoute permissions={['attendance:view']}><Attendance /></PermissionRoute>} />
          </Route>
        </Routes>
        <Toaster />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
