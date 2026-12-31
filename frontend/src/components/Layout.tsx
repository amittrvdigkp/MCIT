import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from './ui/button'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  DollarSign,
  Package,
  Award,
  CreditCard,
  Settings,
  BarChart3,
  CheckSquare,
  LogOut,
  Menu,
  X,
  Layers,
  Building2,
  GraduationCap,
  CalendarCheck
} from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Enquiries', href: '/enquiries', icon: Users },
  { name: 'Courses', href: '/courses', icon: BookOpen },
  { name: 'Admissions', href: '/admissions', icon: FileText },
  { name: 'Fees', href: '/fees', icon: DollarSign },
  { name: 'Stock', href: '/stock', icon: Package },
  { name: 'Certificates', href: '/certificates', icon: Award },
  { name: 'ID Cards', href: '/idcards', icon: CreditCard },
  { name: 'Attendance', href: '/attendance', icon: CalendarCheck },
  { name: 'Batches', href: '/batches', icon: Layers },
  { name: 'Branches', href: '/branches', icon: Building2 },
  { name: 'Faculty', href: '/faculty', icon: GraduationCap },
  { name: 'Admin', href: '/admin', icon: Settings },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
          <div className="flex h-16 items-center justify-between px-6 border-b flex-shrink-0">
            <span className="text-xl font-bold text-primary">MCIT</span>
            <button onClick={() => setSidebarOpen(false)}>
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg ${
                  location.pathname === item.href
                    ? 'bg-primary text-primary-foreground'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="h-5 w-5 mr-3" />
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="border-t p-4 flex-shrink-0">
            <div className="flex items-center mb-4">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <Button onClick={logout} variant="outline" className="w-full">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-1 bg-white border-r h-screen">
          <div className="flex h-16 items-center px-6 border-b flex-shrink-0">
            <span className="text-xl font-bold text-primary">MCIT Institute</span>
          </div>
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg ${
                  location.pathname === item.href
                    ? 'bg-primary text-primary-foreground'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="h-5 w-5 mr-3" />
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="border-t p-4 flex-shrink-0">
            <div className="flex items-center mb-4">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <Button onClick={logout} variant="outline" className="w-full">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8 border-b bg-white lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500">
            <Menu className="h-6 w-6" />
          </button>
          <span className="text-xl font-bold text-primary">MCIT</span>
          <Button onClick={logout} variant="ghost" size="icon">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
