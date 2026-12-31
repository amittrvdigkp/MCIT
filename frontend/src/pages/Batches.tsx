import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { TableToolbar } from '@/components/ui/table-toolbar'
import { Pagination } from '@/components/ui/pagination'
import { useTableState } from '@/hooks/useTableState'

export default function Batches() {
  const [batches, setBatches] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBatch, setEditingBatch] = useState<any>(null)
  const [formData, setFormData] = useState({
    batchName: '',
    course: '',
    faculty: '',
    scheduleType: 'morning',
    scheduleDays: [] as string[],
    startTime: '',
    endTime: '',
    room: '',
    lab: '',
    startDate: '',
    endDate: '',
    capacity: '30',
    status: 'upcoming',
    branch: ''
  })

  useEffect(() => {
    fetchBatches()
    fetchCourses()
    fetchUsers()
    fetchBranches()
  }, [])

  const fetchBatches = async () => {
    try {
      const response = await api.get('/batches')
      setBatches(response.data.data || [])
    } catch (error) {
      console.error('Error fetching batches:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses')
      setCourses(response.data.data)
    } catch (error) {
      console.error('Error fetching courses:', error)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users?role=faculty')
      setUsers(response.data.data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchBranches = async () => {
    try {
      const response = await api.get('/branches')
      setBranches(response.data.data || [])
    } catch (error) {
      console.error('Error fetching branches:', error)
    }
  }

  const handleCreate = () => {
    setEditingBatch(null)
    setFormData({
      batchName: '',
      course: '',
      faculty: '',
      scheduleType: 'morning',
      scheduleDays: [],
      startTime: '',
      endTime: '',
      room: '',
      lab: '',
      startDate: '',
      endDate: '',
      capacity: '30',
      status: 'upcoming',
      branch: ''
    })
    setDialogOpen(true)
  }

  const handleEdit = (batch: any) => {
    setEditingBatch(batch)
    setFormData({
      batchName: batch.batchName,
      course: batch.course?._id || '',
      faculty: batch.faculty?._id || '',
      scheduleType: batch.schedule?.type || 'morning',
      scheduleDays: batch.schedule?.days || [],
      startTime: batch.schedule?.startTime || '',
      endTime: batch.schedule?.endTime || '',
      room: batch.room,
      lab: batch.lab || '',
      startDate: batch.startDate ? batch.startDate.split('T')[0] : '',
      endDate: batch.endDate ? batch.endDate.split('T')[0] : '',
      capacity: batch.capacity?.toString() || '30',
      status: batch.status,
      branch: batch.branch?._id || ''
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this batch?')) return
    try {
      await api.delete(`/batches/${id}`)
      toast.success('Batch deleted successfully')
      fetchBatches()
    } catch (error) {
      toast.error('Error deleting batch')
      console.error('Error deleting batch:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        batchName: formData.batchName,
        course: formData.course,
        faculty: formData.faculty,
        schedule: {
          type: formData.scheduleType,
          days: formData.scheduleDays,
          startTime: formData.startTime,
          endTime: formData.endTime
        },
        room: formData.room,
        lab: formData.lab,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        capacity: parseInt(formData.capacity),
        status: formData.status,
        branch: formData.branch
      }
      if (editingBatch) {
        await api.put(`/batches/${editingBatch._id}`, payload)
        toast.success('Batch updated successfully')
      } else {
        await api.post('/batches', payload)
        toast.success('Batch created successfully')
      }
      setDialogOpen(false)
      fetchBatches()
    } catch (error) {
      toast.error('Error saving batch')
      console.error('Error saving batch:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleDayToggle = (day: string) => {
    const currentDays = formData.scheduleDays
    if (currentDays.includes(day)) {
      setFormData({ ...formData, scheduleDays: currentDays.filter((d: string) => d !== day) })
    } else {
      setFormData({ ...formData, scheduleDays: [...currentDays, day] })
    }
  }

  const batchFilters = [
    {
      key: 'courseFilter',
      label: 'Course',
      options: courses.map((c) => ({ value: c._id, label: c.name })),
      getValue: (item: any) => item.course?._id || item.course || '',
    },
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: 'upcoming', label: 'Upcoming' },
        { value: 'ongoing', label: 'Ongoing' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
      ],
    },
    {
      key: 'scheduleType',
      label: 'Schedule',
      options: [
        { value: 'morning', label: 'Morning' },
        { value: 'afternoon', label: 'Afternoon' },
        { value: 'evening', label: 'Evening' },
        { value: 'weekend', label: 'Weekend' },
        { value: 'online', label: 'Online' },
      ],
      getValue: (item: any) => item.schedule?.type || '',
    },
  ]

  const table = useTableState(batches, {
    pageSize: 10,
    filters: batchFilters,
    searchFn: (item, q) =>
      [item.batchName, item.course?.name, item.faculty?.name, item.room, item.branch?.name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Batches</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Batch
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Batches</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by batch name, course, faculty or room..."
            filters={batchFilters}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch Name</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Faculty</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    No batches found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((batch) => (
                <TableRow key={batch._id}>
                  <TableCell>{batch.batchName}</TableCell>
                  <TableCell>{batch.course?.name}</TableCell>
                  <TableCell>{batch.faculty?.name}</TableCell>
                  <TableCell className="capitalize">{batch.schedule?.type} {batch.schedule?.days?.join(', ')}</TableCell>
                  <TableCell>{batch.room}</TableCell>
                  <TableCell>{batch.enrolledCount || 0} / {batch.capacity}</TableCell>
                  <TableCell className="capitalize">{batch.status}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(batch)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(batch._id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <Pagination
            page={table.page}
            totalPages={table.totalPages}
            total={table.total}
            pageSize={table.pageSize}
            onPageChange={table.setPage}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>{editingBatch ? 'Edit Batch' : 'New Batch'}</DialogTitle>
              <DialogDescription>
                {editingBatch ? 'Update batch details' : 'Create a new course batch'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="batch-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="batchName">Batch Name *</Label>
                <Input
                  id="batchName"
                  name="batchName"
                  value={formData.batchName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="course">Course *</Label>
                  <select
                    id="course"
                    name="course"
                    value={formData.course}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="">Select Course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>{course.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="faculty">Faculty *</Label>
                  <select
                    id="faculty"
                    name="faculty"
                    value={formData.faculty}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="">Select Faculty</option>
                    {users.map((user) => (
                      <option key={user._id} value={user._id}>{user.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Schedule</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="scheduleType">Type *</Label>
                    <select
                      id="scheduleType"
                      name="scheduleType"
                      value={formData.scheduleType}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="morning">Morning</option>
                      <option value="afternoon">Afternoon</option>
                      <option value="evening">Evening</option>
                      <option value="weekend">Weekend</option>
                      <option value="online">Online</option>
                    </select>
                  </div>
                  <div>
                    <Label>Days</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                        <label key={day} className="flex items-center space-x-1">
                          <input
                            type="checkbox"
                            checked={formData.scheduleDays.includes(day)}
                            onChange={() => handleDayToggle(day)}
                            className="w-4 h-4"
                          />
                          <span className="capitalize text-sm">{day.substring(0, 3)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      name="startTime"
                      type="time"
                      value={formData.startTime}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endTime">End Time</Label>
                    <Input
                      id="endTime"
                      name="endTime"
                      type="time"
                      value={formData.endTime}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="room">Room *</Label>
                  <Input
                    id="room"
                    name="room"
                    value={formData.room}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lab">Lab</Label>
                  <Input
                    id="lab"
                    name="lab"
                    value={formData.lab}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="capacity">Capacity *</Label>
                  <Input
                    id="capacity"
                    name="capacity"
                    type="number"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div>
                <Label htmlFor="branch">Branch</Label>
                <select
                  id="branch"
                  name="branch"
                  value={formData.branch}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Branch</option>
                  {branches.map((branch) => (
                    <option key={branch._id} value={branch._id}>{branch.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="batch-form">{editingBatch ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
