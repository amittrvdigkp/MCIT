import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, DollarSign, FileText, TrendingUp, UserPlus, Clock, ArrowRight, Activity, PieChart, BarChart3 } from 'lucide-react'
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6']

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [funnelData, setFunnelData] = useState<any>(null)
  const [feeData, setFeeData] = useState<any>(null)
  const [attendanceData, setAttendanceData] = useState<any>(null)
  const [recentEnquiries, setRecentEnquiries] = useState<any[]>([])
  const [recentAdmissions, setRecentAdmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, funnelRes, feeRes, attendanceRes, enquiriesRes, admissionsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/reports/enquiry-funnel'),
        api.get('/reports/fee-collection'),
        api.get('/reports/attendance'),
        api.get('/enquiries'),
        api.get('/admissions')
      ])

      setStats(statsRes.data.data)
      setFunnelData(funnelRes.data.data)
      setFeeData(feeRes.data.data)
      setAttendanceData(attendanceRes.data.data)
      setRecentEnquiries(enquiriesRes.data.data?.slice(0, 5) || [])
      setRecentAdmissions(admissionsRes.data.data?.slice(0, 5) || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const statCards = [
    {
      title: "Today's Admissions",
      value: stats?.todayAdmissions || 0,
      icon: UserPlus,
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20'
    },
    {
      title: 'Pending Fees',
      value: stats?.pendingFees || 0,
      icon: DollarSign,
      gradient: 'from-amber-500 to-orange-500',
      bgGradient: 'from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20'
    },
    {
      title: 'New Enquiries',
      value: stats?.newEnquiries || 0,
      icon: FileText,
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20'
    },
    {
      title: 'Active Students',
      value: stats?.activeStudents || 0,
      icon: Users,
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20'
    },
    {
      title: 'Monthly Collection',
      value: `₹${(stats?.monthlyFeeCollection || 0).toLocaleString()}`,
      icon: TrendingUp,
      gradient: 'from-indigo-500 to-purple-500',
      bgGradient: 'from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20'
    },
    {
      title: 'Pending Tasks',
      value: stats?.pendingTasks || 0,
      icon: Clock,
      gradient: 'from-rose-500 to-red-500',
      bgGradient: 'from-rose-50 to-red-50 dark:from-rose-900/20 dark:to-red-900/20'
    },
  ]

  const funnelChartData = funnelData?.funnel ? [
    { name: 'New', value: funnelData.funnel.new || 0 },
    { name: 'Contacted', value: funnelData.funnel.contacted || 0 },
    { name: 'Demo', value: funnelData.funnel.demoScheduled || 0 },
    { name: 'Converted', value: funnelData.funnel.converted || 0 },
  ] : []

  const feeChartData = feeData ? [
    { name: 'Collected', value: feeData.collected?.total || 0 },
    { name: 'Pending', value: feeData.pending?.total || 0 },
    { name: 'Overdue', value: feeData.overdue?.total || 0 },
  ] : []

  const attendanceChartData = attendanceData?.stats ? [
    { name: 'Present', value: attendanceData.stats.present || 0 },
    { name: 'Absent', value: attendanceData.stats.absent || 0 },
    { name: 'Late', value: attendanceData.stats.late || 0 },
  ] : []

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl gradient-primary p-8 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
          <p className="text-white/90 text-lg">Here's what's happening at your institute today</p>
          <div className="flex gap-4 mt-6">
            <Link to="/enquiries">
              <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0">
                View Enquiries <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/admissions">
              <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0">
                New Admission <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card
            key={index}
            className={`border-0 bg-gradient-to-br ${stat.bgGradient} hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enquiry Funnel */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Enquiry Funnel</CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Conversion pipeline overview</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <PieChart className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            {funnelChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <RechartsPie>
                  <Pie
                    data={funnelChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {funnelChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Fee Collection */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Fee Collection</CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Payment status breakdown</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            {feeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={feeChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Attendance */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Attendance</CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Today's attendance status</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Activity className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </CardHeader>
          <CardContent>
            {attendanceChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={attendanceChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Enquiries */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Recent Enquiries</CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Latest student inquiries</p>
            </div>
            <Link to="/enquiries">
              <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentEnquiries.length > 0 ? (
                recentEnquiries.map((enquiry) => (
                  <div key={enquiry._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                        <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{enquiry.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{enquiry.phone}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        enquiry.status === 'new' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        enquiry.status === 'converted' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {enquiry.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-400 py-8">No recent enquiries</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Admissions */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Recent Admissions</CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Latest student enrollments</p>
            </div>
            <Link to="/admissions">
              <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAdmissions.length > 0 ? (
                recentAdmissions.map((admission) => (
                  <div key={admission._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{admission.name || admission.student?.name || 'Student'}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{admission.enrollmentNumber || admission.admissionNumber}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(admission.admissionDate || admission.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-400 py-8">No recent admissions</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Common tasks and shortcuts</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: 'New Enquiry', href: '/enquiries', icon: FileText, color: 'from-purple-500 to-pink-500' },
              { name: 'New Admission', href: '/admissions', icon: UserPlus, color: 'from-blue-500 to-cyan-500' },
              { name: 'Record Fee', href: '/fees', icon: DollarSign, color: 'from-green-500 to-emerald-500' },
              { name: 'Mark Attendance', href: '/attendance', icon: Activity, color: 'from-orange-500 to-red-500' },
              { name: 'View Reports', href: '/reports', icon: BarChart3, color: 'from-indigo-500 to-purple-500' },
              { name: 'Manage Tasks', href: '/tasks', icon: Clock, color: 'from-rose-500 to-red-500' },
            ].map((action) => (
              <Link key={action.name} to={action.href}>
                <div className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-md transition-all cursor-pointer">
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {action.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
