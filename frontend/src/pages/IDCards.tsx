import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2, Eye, Printer } from 'lucide-react'
import { toast } from 'sonner'
import { TableToolbar } from '@/components/ui/table-toolbar'
import { Pagination } from '@/components/ui/pagination'
import { useTableState } from '@/hooks/useTableState'

const IDCARD_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'expired', label: 'Expired' },
      { value: 'lost', label: 'Lost' },
      { value: 'replaced', label: 'Replaced' },
      { value: 'cancelled', label: 'Cancelled' },
    ],
  },
]

export default function IDCards() {
  const [idCards, setIdCards] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [admissions, setAdmissions] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<any>(null)
  const [formData, setFormData] = useState({
    student: '',
    admission: '',
    course: '',
    issueDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    template: 'default',
    bloodGroup: '',
    emergencyContact: '',
    address: '',
    status: 'active'
  })

  useEffect(() => {
    fetchIDCards()
    fetchStudents()
    fetchAdmissions()
    fetchCourses()
  }, [])

  const fetchIDCards = async () => {
    try {
      const response = await api.get('/idcards')
      setIdCards(response.data.data)
    } catch (error) {
      console.error('Error fetching ID cards:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/users?role=student')
      setStudents(response.data.data || [])
    } catch (error) {
      console.error('Error fetching students:', error)
    }
  }

  const fetchAdmissions = async () => {
    try {
      const response = await api.get('/admissions')
      setAdmissions(response.data.data || [])
    } catch (error) {
      console.error('Error fetching admissions:', error)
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

  const handleCreate = () => {
    setEditingCard(null)
    setFormData({
      student: '',
      admission: '',
      course: '',
      issueDate: new Date().toISOString().split('T')[0],
      expiryDate: '',
      template: 'default',
      bloodGroup: '',
      emergencyContact: '',
      address: '',
      status: 'active'
    })
    setDialogOpen(true)
  }

  const handleEdit = (card: any) => {
    setEditingCard(card)
    setFormData({
      student: card.student?._id || '',
      admission: card.admission?._id || '',
      course: card.course?._id || '',
      issueDate: card.issueDate ? card.issueDate.split('T')[0] : new Date().toISOString().split('T')[0],
      expiryDate: card.expiryDate ? card.expiryDate.split('T')[0] : '',
      template: card.template,
      bloodGroup: card.fields?.bloodGroup || '',
      emergencyContact: card.fields?.emergencyContact || '',
      address: card.fields?.address || '',
      status: card.status
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ID card?')) return
    try {
      await api.delete(`/idcards/${id}`)
      toast.success('ID card deleted successfully')
      fetchIDCards()
    } catch (error) {
      toast.error('Error deleting ID card')
      console.error('Error deleting ID card:', error)
    }
  }

  const handleViewPDF = async (id: string) => {
    try {
      const response = await api.get(`/idcards/${id}/pdf`)
      const pdfPath = response.data.pdfPath
      const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'
      window.open(`${baseUrl}${pdfPath}`, '_blank')
    } catch (error) {
      toast.error('Error generating PDF')
      console.error('Error generating PDF:', error)
    }
  }

  const handlePrintPDF = async (id: string) => {
    try {
      const response = await api.get(`/idcards/${id}/pdf`)
      const pdfPath = response.data.pdfPath
      const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'
      const printWindow = window.open(`${baseUrl}${pdfPath}`, '_blank')
      printWindow?.print()
    } catch (error) {
      toast.error('Error generating PDF')
      console.error('Error generating PDF:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        student: formData.student,
        admission: formData.admission,
        course: formData.course,
        issueDate: formData.issueDate,
        expiryDate: formData.expiryDate || undefined,
        template: formData.template,
        fields: {
          bloodGroup: formData.bloodGroup,
          emergencyContact: formData.emergencyContact,
          address: formData.address
        },
        status: formData.status
      }
      if (editingCard) {
        await api.put(`/idcards/${editingCard._id}`, payload)
        toast.success('ID card updated successfully')
      } else {
        await api.post('/idcards', payload)
        toast.success('ID card issued successfully')
      }
      setDialogOpen(false)
      fetchIDCards()
    } catch (error) {
      toast.error('Error saving ID card')
      console.error('Error saving ID card:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const table = useTableState(idCards, {
    pageSize: 10,
    filters: IDCARD_FILTERS,
    searchFn: (item, q) =>
      [item.cardNumber, item.student?.name, item.course?.name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">ID Cards</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Issue ID Card
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Issued ID Cards</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by card no, student or course..."
            filters={IDCARD_FILTERS}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Card No</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No ID cards found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((card) => (
                <TableRow key={card._id}>
                  <TableCell>{card.cardNumber}</TableCell>
                  <TableCell>{card.student?.name}</TableCell>
                  <TableCell>{card.course?.name}</TableCell>
                  <TableCell>{new Date(card.issueDate).toLocaleDateString()}</TableCell>
                  <TableCell>{card.expiryDate ? new Date(card.expiryDate).toLocaleDateString() : '-'}</TableCell>
                  <TableCell className="capitalize">{card.status}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleViewPDF(card._id)} title="View PDF">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handlePrintPDF(card._id)} title="Print PDF">
                        <Printer className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(card)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(card._id)}>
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
              <DialogTitle>{editingCard ? 'Edit ID Card' : 'Issue ID Card'}</DialogTitle>
              <DialogDescription>
                {editingCard ? 'Update ID card details' : 'Generate a new student ID card'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="idcard-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="student">Student *</Label>
                <select
                  id="student"
                  name="student"
                  value={formData.student}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Student</option>
                  {students.map((student) => (
                    <option key={student._id} value={student._id}>{student.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="admission">Admission *</Label>
                <select
                  id="admission"
                  name="admission"
                  value={formData.admission}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Admission</option>
                  {admissions.map((adm) => (
                    <option key={adm._id} value={adm._id}>{adm.enrollmentNumber}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="course">Course</Label>
                <select
                  id="course"
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="issueDate">Issue Date</Label>
                  <Input
                    id="issueDate"
                    name="issueDate"
                    type="date"
                    value={formData.issueDate}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    name="expiryDate"
                    type="date"
                    value={formData.expiryDate}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="template">Template</Label>
                <select
                  id="template"
                  name="template"
                  value={formData.template}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="default">Default</option>
                  <option value="classic">Classic</option>
                  <option value="modern">Modern</option>
                </select>
              </div>
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Additional Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="bloodGroup">Blood Group</Label>
                    <Input
                      id="bloodGroup"
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                    <Input
                      id="emergencyContact"
                      name="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </div>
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
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="lost">Lost</option>
                  <option value="replaced">Replaced</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="idcard-form">{editingCard ? 'Update' : 'Issue'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
