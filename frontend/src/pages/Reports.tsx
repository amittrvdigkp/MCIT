import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function Reports() {
  const [funnelData, setFunnelData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const response = await api.get('/reports/enquiry-funnel')
      setFunnelData(response.data.data)
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Reports & Analytics</h1>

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

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Conversion Rate</span>
                    <span className="font-bold text-2xl">{funnelData.conversionRate}%</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Available Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {['Admission Register', 'Fee Collection', 'Certificate Log', 'Stock Movement', 'Exam Results', 'Attendance'].map((report) => (
              <div key={report} className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <h3 className="font-medium">{report}</h3>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
