import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { GraduationCap, Shield, Users, BookOpen, Award, BarChart3 } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: Users, text: 'Student Management' },
    { icon: BookOpen, text: 'Course & Batch Tracking' },
    { icon: Award, text: 'Certificates & ID Cards' },
    { icon: BarChart3, text: 'Analytics & Reports' },
  ]

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">MCIT Institute</h1>
              <p className="text-white/80">Management Portal</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold mb-4 leading-tight">
            Manage Your<br />Institute Efficiently
          </h2>
          <p className="text-lg text-white/90 mb-8 max-w-md">
            Streamline admissions, attendance, fees, and student records all in one place.
          </p>

          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <feature.icon className="h-5 w-5" />
                </div>
                <span className="text-white/90">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-950">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-2xl font-bold gradient-text">MCIT Institute</span>
          </div>

          <Card className="border-0 shadow-xl shadow-gray-200/50 dark:shadow-none dark:bg-gray-900">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <div className="hidden lg:flex justify-center mb-4">
                  <div className="h-12 w-12 rounded-2xl gradient-primary flex items-center justify-center text-white">
                    <Shield className="h-6 w-6" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Sign in to your account to continue</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 rounded-xl"
                  />
                </div>
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  </div>
                )}
                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl gradient-primary border-0 text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-400 dark:text-gray-500 text-center mb-3">Demo credentials</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <p className="font-medium text-gray-700 dark:text-gray-300">Admin</p>
                    <p className="text-gray-500 dark:text-gray-400">admin@mcit.com</p>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <p className="font-medium text-gray-700 dark:text-gray-300">Reception</p>
                    <p className="text-gray-500 dark:text-gray-400">reception@mcit.com</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
