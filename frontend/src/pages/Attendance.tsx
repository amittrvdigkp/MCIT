import { useState, useEffect } from 'react'
import { Plus, Search, Calendar, CheckCircle, XCircle, Clock, MinusCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import api from '@/lib/api'

interface Student {
  _id: string
  name: string
  email: string
  phone: string
}

interface Batch {
  _id: string
  batchName: string
}

interface Attendance {
  _id: string
  student: Student
  batch: Batch
  date: string
  status: 'present' | 'absent' | 'late' | 'half_day'
  checkInTime?: string
  checkOutTime?: string
  notes?: string
  markedBy: { name: string }
}

export default function Attendance() {
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [showBulkForm, setShowBulkForm] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedBatch, setSelectedBatch] = useState('')
  const [filters, setFilters] = useState({
    date: '',
    batch: '',
    status: ''
  })

  const [formData, setFormData] = useState({
    student: '',
    batch: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present' as 'present' | 'absent' | 'late' | 'half_day',
    checkInTime: '',
    checkOutTime: '',
    notes: ''
  })

  const [bulkAttendance, setBulkAttendance] = useState<{ student: string; status: string }[]>([])
  const [recentAttendance, setRecentAttendance] = useState<Attendance[]>([])

  useEffect(() => {
    fetchAttendance()
    fetchStudents()
    fetchBatches()
    fetchRecentAttendance()
  }, [])

  const fetchAttendance = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.date) params.append('date', filters.date)
      if (filters.batch) params.append('batch', filters.batch)
      if (filters.status) params.append('status', filters.status)

      const response = await api.get(`/attendance?${params.toString()}`)
      setAttendance(response.data.data)
    } catch (error) {
      toast.error('Error fetching attendance')
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/users?role=student')
      setStudents(response.data.data)
    } catch (error) {
      toast.error('Error fetching students')
    }
  }

  const fetchBatches = async () => {
    try {
      const response = await api.get('/batches')
      setBatches(response.data.data)
    } catch (error) {
      toast.error('Error fetching batches')
    }
  }

  const fetchRecentAttendance = async () => {
    try {
      const response = await api.get('/attendance?limit=10')
      setRecentAttendance(response.data.data)
    } catch (error) {
      toast.error('Error fetching recent attendance')
    }
  }

  const handleCreate = async () => {
    try {
      await api.post('/attendance', formData)
      toast.success('Attendance marked successfully')
      setShowAddForm(false)
      setFormData({
        student: '',
        batch: '',
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        checkInTime: '',
        checkOutTime: '',
        notes: ''
      })
      fetchAttendance()
    } catch (error) {
      toast.error('Error marking attendance')
    }
  }

  const handleBulkMark = async () => {
    try {
      const attendanceData = bulkAttendance.map(ba => ({
        student: ba.student,
        status: ba.status
      }))

      await api.post('/attendance/bulk', {
        batch: selectedBatch,
        date: selectedDate,
        attendanceData
      })
      toast.success('Bulk attendance marked successfully')
      setShowBulkForm(false)
      fetchAttendance()
    } catch (error) {
      toast.error('Error marking bulk attendance')
    }
  }

  const handleStatusChange = (studentId: string, status: string) => {
    setBulkAttendance(prev =>
      prev.map(ba => ba.student === studentId ? { ...ba, status } : ba)
    )
  }

  const loadBatchStudents = async (batchId: string) => {
    try {
      const response = await api.get(`/admissions?batch=${batchId}`)
      const admissions = response.data.data
      setBulkAttendance(
        admissions.map((adm: any) => ({
          student: adm.student._id,
          status: 'present'
        }))
      )
    } catch (error) {
      toast.error('Error loading batch students')
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'absent':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'late':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'half_day':
        return <MinusCircle className="h-4 w-4 text-orange-500" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800'
      case 'absent':
        return 'bg-red-100 text-red-800'
      case 'late':
        return 'bg-yellow-100 text-yellow-800'
      case 'half_day':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Management</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowBulkForm(true)}>
            <Calendar className="mr-2 h-4 w-4" />
            Bulk Mark Attendance
          </Button>
          <Button onClick={() => setShowAddForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Mark Attendance
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Recent Attendance Feed</CardTitle>
        </CardHeader>
        <CardContent>
          {recentAttendance.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No recent attendance records</p>
          ) : (
            <div className="space-y-3">
              {recentAttendance.map((att) => (
                <div key={att._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(att.status)}`}>
                      {att.status === 'present' && <CheckCircle className="h-5 w-5" />}
                      {att.status === 'absent' && <XCircle className="h-5 w-5" />}
                      {att.status === 'late' && <Clock className="h-5 w-5" />}
                      {att.status === 'half_day' && <MinusCircle className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="font-medium">{att.student?.name || 'Unknown'}</p>
                      <p className="text-sm text-gray-500">{att.batch?.batchName || 'Unknown Batch'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium capitalize">{att.status.replace('_', ' ')}</p>
                    <p className="text-xs text-gray-500">{new Date(att.date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {showBulkForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Bulk Mark Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bulkBatch">Batch</Label>
                  <select
                    id="bulkBatch"
                    className="w-full p-2 border rounded"
                    value={selectedBatch}
                    onChange={(e) => {
                      setSelectedBatch(e.target.value)
                      loadBatchStudents(e.target.value)
                    }}
                  >
                    <option value="">Select batch</option>
                    {batches.map(batch => (
                      <option key={batch._id} value={batch._id}>{batch.batchName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="bulkDate">Date</Label>
                  <Input
                    id="bulkDate"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>
              {bulkAttendance.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bulkAttendance.map((ba) => {
                      const student = students.find(s => s._id === ba.student)
                      return (
                        <TableRow key={ba.student}>
                          <TableCell>{student?.name || 'Unknown'}</TableCell>
                          <TableCell>
                            <select
                              className="p-2 border rounded"
                              value={ba.status}
                              onChange={(e) => handleStatusChange(ba.student, e.target.value)}
                            >
                              <option value="present">Present</option>
                              <option value="absent">Absent</option>
                              <option value="late">Late</option>
                              <option value="half_day">Half Day</option>
                            </select>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
              <div className="flex gap-2">
                <Button onClick={handleBulkMark}>Mark Attendance</Button>
                <Button variant="outline" onClick={() => setShowBulkForm(false)}>Cancel</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {showAddForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Mark Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="student">Student</Label>
                <select
                  id="student"
                  className="w-full p-2 border rounded"
                  value={formData.student}
                  onChange={(e) => setFormData({ ...formData, student: e.target.value })}
                >
                  <option value="">Select student</option>
                  {students.map(student => (
                    <option key={student._id} value={student._id}>{student.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="batch">Batch</Label>
                <select
                  id="batch"
                  className="w-full p-2 border rounded"
                  value={formData.batch}
                  onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                >
                  <option value="">Select batch</option>
                  {batches.map(batch => (
                    <option key={batch._id} value={batch._id}>{batch.batchName}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  className="w-full p-2 border rounded"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="half_day">Half Day</option>
                </select>
              </div>
              <div>
                <Label htmlFor="checkInTime">Check In Time</Label>
                <Input
                  id="checkInTime"
                  type="time"
                  value={formData.checkInTime}
                  onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="checkOutTime">Check Out Time</Label>
                <Input
                  id="checkOutTime"
                  type="time"
                  value={formData.checkOutTime}
                  onChange={(e) => setFormData({ ...formData, checkOutTime: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreate}>Mark Attendance</Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="filterDate">Date</Label>
              <Input
                id="filterDate"
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="filterBatch">Batch</Label>
              <select
                id="filterBatch"
                className="w-full p-2 border rounded"
                value={filters.batch}
                onChange={(e) => setFilters({ ...filters, batch: e.target.value })}
              >
                <option value="">All batches</option>
                {batches.map(batch => (
                  <option key={batch._id} value={batch._id}>{batch.batchName}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <Label htmlFor="filterStatus">Status</Label>
              <select
                id="filterStatus"
                className="w-full p-2 border rounded"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">All statuses</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
                <option value="half_day">Half Day</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button onClick={fetchAttendance} variant="outline">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Marked By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendance.map((att) => (
                <TableRow key={att._id}>
                  <TableCell className="font-medium">{att.student.name}</TableCell>
                  <TableCell>{att.batch?.batchName || 'N/A'}</TableCell>
                  <TableCell>{new Date(att.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(att.status)}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(att.status)}`}>
                        {att.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{att.checkInTime || '-'}</TableCell>
                  <TableCell>{att.checkOutTime || '-'}</TableCell>
                  <TableCell>{att.markedBy?.name || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
