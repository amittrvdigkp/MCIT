import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function Reports() {
  const [funnelData, setFunnelData] = useState<any>(null)
  const [feeData, setFeeData] = useState<any>(null)
  const [attendanceData, setAttendanceData] = useState<any>(null)
  const [selectedReport, setSelectedReport] = useState<string>('overview')
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  useEffect(() => {
    fetchReports()
  }, [selectedReport, dateRange])

  const fetchReports = async () => {
    try {
      const params = new URLSearchParams()
      if (dateRange.start) params.append('startDate', dateRange.start)
      if (dateRange.end) params.append('endDate', dateRange.end)

      const [funnelRes, feeRes, attendanceRes] = await Promise.all([
        api.get(`/reports/enquiry-funnel?${params.toString()}`),
        api.get(`/reports/fee-collection?${params.toString()}`),
        api.get(`/reports/attendance?${params.toString()}`)
      ])
      setFunnelData(funnelRes.data.data)
      setFeeData(feeRes.data.data)
      setAttendanceData(attendanceRes.data.data)
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <div className="flex gap-2">
          <Input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            className="w-auto"
          />
          <Input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            className="w-auto"
          />
          <Button onClick={fetchReports}>Apply Filter</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Enquiries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{funnelData?.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{funnelData?.conversionRate || 0}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Fee Collected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">₹{feeData?.collected?.total?.toLocaleString() || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Pending Fees</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">₹{feeData?.pending?.total?.toLocaleString() || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enquiry Conversion Funnel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {funnelData && (
              <>
                <div className="flex justify-between items-center">
                  <span>New Enquiries</span>
                  <span className="font-bold">{funnelData.funnel.new}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${(funnelData.funnel.new / funnelData.total) * 100}%` }}
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span>Contacted</span>
                  <span className="font-bold">{funnelData.funnel.contacted}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-600 h-2 rounded-full" 
                    style={{ width: `${(funnelData.funnel.contacted / funnelData.total) * 100}%` }}
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span>Demo Scheduled</span>
                  <span className="font-bold">{funnelData.funnel.demoScheduled}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-orange-600 h-2 rounded-full" 
                    style={{ width: `${(funnelData.funnel.demoScheduled / funnelData.total) * 100}%` }}
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span>Converted</span>
                  <span className="font-bold text-green-600">{funnelData.funnel.converted}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${(funnelData.funnel.converted / funnelData.total) * 100}%` }}
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span>Lost</span>
                  <span className="font-bold text-red-600">{funnelData.funnel.lost}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-600 h-2 rounded-full" 
                    style={{ width: `${(funnelData.funnel.lost / funnelData.total) * 100}%` }}
                  />
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Fee Collection Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Collected</span>
                <span className="font-bold text-green-600">₹{feeData?.collected?.total?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Pending</span>
                <span className="font-bold text-yellow-600">₹{feeData?.pending?.total?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Overdue</span>
                <span className="font-bold text-red-600">₹{feeData?.overdue?.total?.toLocaleString() || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Total Records</span>
                <span className="font-bold">{attendanceData?.stats?.total || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Present</span>
                <span className="font-bold text-green-600">{attendanceData?.stats?.present || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Absent</span>
                <span className="font-bold text-red-600">{attendanceData?.stats?.absent || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Attendance Rate</span>
                <span className="font-bold text-blue-600">{attendanceData?.stats?.percentage || 0}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
