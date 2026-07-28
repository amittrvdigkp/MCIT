import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus } from 'lucide-react'

export default function Admissions() {
  const [admissions, setAdmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAdmissions()
  }, [])

  const fetchAdmissions = async () => {
    try {
      const response = await api.get('/admissions')
      setAdmissions(response.data.data)
    } catch (error) {
      console.error('Error fetching admissions:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Admissions</h1>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Admission
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Admissions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Enrollment No</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fees Paid</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admissions.map((admission) => (
                <TableRow key={admission._id}>
                  <TableCell>{admission.enrollmentNumber}</TableCell>
                  <TableCell>{admission.student?.name}</TableCell>
                  <TableCell>{admission.course?.name}</TableCell>
                  <TableCell>{admission.batch?.batchName}</TableCell>
                  <TableCell className="capitalize">{admission.status}</TableCell>
                  <TableCell>₹{admission.fees.paid} / ₹{admission.fees.total}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
