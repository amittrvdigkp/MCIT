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
  CalendarCheck,
  ChevronRight,
  Moon,
  Sun,
  PackageOpen
} from 'lucide-react'
import { useState, useEffect } from 'react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, permissions: ['dashboard:view'] },
  { name: 'Enquiries', href: '/enquiries', icon: Users, permissions: ['enquiries:view'] },
  { name: 'Courses', href: '/courses', icon: BookOpen, permissions: ['courses:view'] },
  { name: 'Admissions', href: '/admissions', icon: FileText, permissions: ['admissions:view'] },
  { name: 'Fees', href: '/fees', icon: DollarSign, permissions: ['fees:view'] },
  { name: 'Stock', href: '/stock', icon: Package, permissions: ['stock:view'] },
  { name: 'Stock Allotment', href: '/stock-allotment', icon: PackageOpen, permissions: ['stock:view'] },
  { name: 'My Allotments', href: '/my-allotments', icon: PackageOpen, permissions: ['dashboard:view'] },
  { name: 'Certificates', href: '/certificates', icon: Award, permissions: ['certificates:view'] },
  { name: 'ID Cards', href: '/idcards', icon: CreditCard, permissions: ['idcards:view'] },
  { name: 'Attendance', href: '/attendance', icon: CalendarCheck, permissions: ['attendance:view'] },
  { name: 'Batches', href: '/batches', icon: Layers, permissions: ['batches:view'] },
  { name: 'Branches', href: '/branches', icon: Building2, permissions: ['branches:view'] },
  { name: 'Faculty', href: '/faculty', icon: GraduationCap, permissions: ['faculty:view'] },
  { name: 'Admin', href: '/admin', icon: Settings, permissions: ['admin:view'] },
  { name: 'Reports', href: '/reports', icon: BarChart3, permissions: ['reports:view'] },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare, permissions: ['tasks:view'] },
]

export default function Layout() {
  const { user, logout, hasAnyPermission } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark')
    setDarkMode(isDark)
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const filteredNavigation = navigation.filter((item) =>
    hasAnyPermission(item.permissions)
  )

  const currentPage = filteredNavigation.find((item) =>
    item.href === '/' ? location.pathname === '/' : location.pathname.startsWith(item.href)
  )

  const renderNavItem = (item: typeof navigation[0]) => {
    const isActive = item.href === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.href)

    return (
      <Link
        key={item.name}
        to={item.href}
        onClick={() => setSidebarOpen(false)}
        className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isActive
            ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        <item.icon className={`h-5 w-5 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
        <span>{item.name}</span>
        {isActive && <ChevronRight className="h-4 w-4 ml-auto opacity-70" />}
      </Link>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white dark:bg-gray-900 shadow-2xl transform transition-transform duration-300">
          <div className="flex h-16 items-center justify-between px-6 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center text-white font-bold text-sm">
                M
              </div>
              <span className="text-xl font-bold gradient-text">MCIT</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {filteredNavigation.map((item) => renderNavItem(item))}
          </nav>
          <div className="border-t border-gray-100 dark:border-gray-800 p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-white font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <Button onClick={logout} variant="outline" className="w-full rounded-xl">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex flex-col flex-1 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-screen">
          <div className="flex h-16 items-center px-6 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl gradient-primary flex items-center justify-center text-white font-bold">
                M
              </div>
              <div>
                <span className="text-lg font-bold gradient-text block leading-tight">MCIT</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Institute Portal</span>
              </div>
            </div>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {filteredNavigation.map((item) => renderNavItem(item))}
          </nav>
          <div className="border-t border-gray-100 dark:border-gray-800 p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-white font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <Button onClick={logout} variant="outline" className="w-full rounded-xl">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Header */}
        <header className="sticky top-0 z-40 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
          <div className="flex h-full items-center justify-between px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden sm:block">
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {currentPage?.name || 'Dashboard'}
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Welcome back, {user?.name?.split(' ')[0]}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleDarkMode}
                className="rounded-xl"
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-gray-700">
                <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-semibold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
