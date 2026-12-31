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

const ENQUIRY_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'new', label: 'New' },
      { value: 'contacted', label: 'Contacted' },
      { value: 'demo_scheduled', label: 'Demo Scheduled' },
      { value: 'converted', label: 'Converted' },
      { value: 'lost', label: 'Lost' },
    ],
  },
  {
    key: 'source',
    label: 'Source',
    options: [
      { value: 'walk_in', label: 'Walk In' },
      { value: 'advertisement', label: 'Advertisement' },
      { value: 'referral', label: 'Referral' },
      { value: 'website', label: 'Website' },
      { value: 'social_media', label: 'Social Media' },
      { value: 'other', label: 'Other' },
    ],
  },
]

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEnquiry, setEditingEnquiry] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    courseInterest: '',
    source: 'walk_in',
    status: 'new',
    assignedTo: '',
    followUpDate: '',
    demoScheduledDate: '',
    notes: ''
  })

  useEffect(() => {
    fetchEnquiries()
    fetchCourses()
    fetchUsers()
  }, [])

  const fetchEnquiries = async () => {
    try {
      const response = await api.get('/enquiries')
      setEnquiries(response.data.data)
    } catch (error) {
      console.error('Error fetching enquiries:', error)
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
      const response = await api.get('/admin/users')
      setUsers(response.data.data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const handleCreate = () => {
    setEditingEnquiry(null)
    setFormData({
      name: '',
      phone: '',
      email: '',
      courseInterest: '',
      source: 'walk_in',
      status: 'new',
      assignedTo: '',
      followUpDate: '',
      demoScheduledDate: '',
      notes: ''
    })
    setDialogOpen(true)
  }

  const handleEdit = (enquiry: any) => {
    setEditingEnquiry(enquiry)
    setFormData({
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email || '',
      courseInterest: enquiry.courseInterest?._id || '',
      source: enquiry.source,
      status: enquiry.status,
      assignedTo: enquiry.assignedTo?._id || '',
      followUpDate: enquiry.followUpDate ? enquiry.followUpDate.split('T')[0] : '',
      demoScheduledDate: enquiry.demoScheduledDate ? enquiry.demoScheduledDate.split('T')[0] : '',
      notes: enquiry.notes || ''
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this enquiry?')) return
    try {
      await api.delete(`/enquiries/${id}`)
      toast.success('Enquiry deleted successfully')
      fetchEnquiries()
    } catch (error) {
      toast.error('Error deleting enquiry')
      console.error('Error deleting enquiry:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingEnquiry) {
        await api.put(`/enquiries/${editingEnquiry._id}`, formData)
        toast.success('Enquiry updated successfully')
      } else {
        await api.post('/enquiries', formData)
        toast.success('Enquiry created successfully')
      }
      setDialogOpen(false)
      fetchEnquiries()
    } catch (error) {
      toast.error('Error saving enquiry')
      console.error('Error saving enquiry:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const table = useTableState(enquiries, {
    pageSize: 10,
    searchKeys: ['name', 'phone', 'email', 'enquiryNumber'],
    filters: ENQUIRY_FILTERS,
    searchFn: (item, q) =>
      [item.name, item.phone, item.email, item.enquiryNumber, item.courseInterest?.name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Enquiries</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Enquiry
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Enquiries</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by name, phone, email or enquiry no..."
            filters={ENQUIRY_FILTERS}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Enquiry No</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No enquiries found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((enquiry) => (
                <TableRow key={enquiry._id}>
                  <TableCell>{enquiry.enquiryNumber}</TableCell>
                  <TableCell>{enquiry.name}</TableCell>
                  <TableCell>{enquiry.phone}</TableCell>
                  <TableCell>{enquiry.courseInterest?.name || '-'}</TableCell>
                  <TableCell className="capitalize">{enquiry.status.replace('_', ' ')}</TableCell>
                  <TableCell className="capitalize">{enquiry.source.replace('_', ' ')}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(enquiry)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(enquiry._id)}>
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
              <DialogTitle>{editingEnquiry ? 'Edit Enquiry' : 'New Enquiry'}</DialogTitle>
              <DialogDescription>
                {editingEnquiry ? 'Update enquiry details' : 'Add a new student enquiry'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="enquiry-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label htmlFor="courseInterest">Course *</Label>
                <select
                  id="courseInterest"
                  name="courseInterest"
                  value={formData.courseInterest}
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
                <Label htmlFor="source">Source</Label>
                <select
                  id="source"
                  name="source"
                  value={formData.source}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="walk_in">Walk In</option>
                  <option value="advertisement">Advertisement</option>
                  <option value="referral">Referral</option>
                  <option value="website">Website</option>
                  <option value="social_media">Social Media</option>
                  <option value="other">Other</option>
                </select>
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
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="demo_scheduled">Demo Scheduled</option>
                  <option value="converted">Converted</option>
                  <option value="lost">Lost</option>
                </select>
              </div>
              <div>
                <Label htmlFor="assignedTo">Assigned To</Label>
                <select
                  id="assignedTo"
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select User</option>
                  {users.map((user) => (
                    <option key={user._id} value={user._id}>{user.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="followUpDate">Follow Up Date</Label>
                <Input
                  id="followUpDate"
                  name="followUpDate"
                  type="date"
                  value={formData.followUpDate}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label htmlFor="demoScheduledDate">Demo Scheduled Date</Label>
                <Input
                  id="demoScheduledDate"
                  name="demoScheduledDate"
                  type="date"
                  value={formData.demoScheduledDate}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="enquiry-form">{editingEnquiry ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
