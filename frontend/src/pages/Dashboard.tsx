import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, DollarSign, FileText, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/dashboard')
      setStats(response.data.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  const statCards = [
    { title: "Today's Admissions", value: stats?.todayAdmissions || 0, icon: Users, color: 'text-blue-600' },
    { title: 'Pending Fees', value: stats?.pendingFees || 0, icon: DollarSign, color: 'text-green-600' },
    { title: 'New Enquiries', value: stats?.newEnquiries || 0, icon: FileText, color: 'text-purple-600' },
    { title: 'Active Students', value: stats?.activeStudents || 0, icon: Users, color: 'text-orange-600' },
    { title: 'Monthly Collection', value: `₹${stats?.monthlyFeeCollection || 0}`, icon: DollarSign, color: 'text-green-600' },
    { title: 'Conversion Rate', value: `${stats?.conversionRate || 0}%`, icon: TrendingUp, color: 'text-blue-600' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
