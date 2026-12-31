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

export default function Admissions() {
  const [admissions, setAdmissions] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [enquiries, setEnquiries] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [batches, setBatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAdmission, setEditingAdmission] = useState<any>(null)
  const [studentSource, setStudentSource] = useState<'existing' | 'enquiry'>('existing')
  const [formData, setFormData] = useState({
    student: '',
    enquiry: '',
    course: '',
    batch: '',
    feesTotal: '',
    feesPaid: '',
    discount: '',
    scholarship: '',
    status: 'active',
    admissionDate: new Date().toISOString().split('T')[0],
    // New student fields from enquiry
    name: '',
    phone: '',
    email: '',
    password: '',
    photo: ''
  })

  useEffect(() => {
    fetchAdmissions()
    fetchStudents()
    fetchEnquiries()
    fetchCourses()
    fetchBatches()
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

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/users?role=student')
      setStudents(response.data.data || [])
    } catch (error) {
      console.error('Error fetching students:', error)
    }
  }

  const fetchEnquiries = async () => {
    try {
      const response = await api.get('/enquiries')
      setEnquiries(response.data.data || [])
    } catch (error) {
      console.error('Error fetching enquiries:', error)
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

  const fetchBatches = async () => {
    try {
      const response = await api.get('/batches')
      setBatches(response.data.data || [])
    } catch (error) {
      console.error('Error fetching batches:', error)
    }
  }

  const handleCreate = () => {
    setEditingAdmission(null)
    setStudentSource('existing')
    setFormData({
      student: '',
      enquiry: '',
      course: '',
      batch: '',
      feesTotal: '',
      feesPaid: '',
      discount: '',
      scholarship: '',
      status: 'active',
      admissionDate: new Date().toISOString().split('T')[0],
      name: '',
      phone: '',
      email: '',
      password: '',
      photo: ''
    })
    setDialogOpen(true)
  }

  const handleEdit = (admission: any) => {
    setEditingAdmission(admission)
    setStudentSource('existing')
    setFormData({
      student: admission.student?._id || '',
      enquiry: '',
      course: admission.course?._id || '',
      batch: admission.batch?._id || '',
      feesTotal: admission.fees.total?.toString() || '',
      feesPaid: admission.fees.paid?.toString() || '',
      discount: admission.fees.discount?.toString() || '',
      scholarship: admission.fees.scholarship?.toString() || '',
      status: admission.status,
      admissionDate: admission.admissionDate ? admission.admissionDate.split('T')[0] : new Date().toISOString().split('T')[0],
      name: '',
      phone: '',
      email: '',
      password: '',
      photo: admission.documents?.photo || ''
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this admission?')) return
    try {
      await api.delete(`/admissions/${id}`)
      toast.success('Admission deleted successfully')
      fetchAdmissions()
    } catch (error) {
      toast.error('Error deleting admission')
      console.error('Error deleting admission:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      let studentId = formData.student
      
      // If creating from enquiry, create student first
      if (studentSource === 'enquiry' && formData.enquiry && !editingAdmission) {
        const studentPayload = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: 'student'
        }
        const studentResponse = await api.post('/auth/register', studentPayload)
        studentId = studentResponse.data.user._id
        
        // Update enquiry status
        await api.put(`/enquiries/${formData.enquiry}`, { status: 'converted', convertedToAdmission: studentId })
      }
      
      const total = parseInt(formData.feesTotal) || 0
      const paid = parseInt(formData.feesPaid) || 0
      const discount = parseInt(formData.discount) || 0
      const scholarship = parseInt(formData.scholarship) || 0
      
      // Get course fee structure for snapshot
      const course = courses.find(c => c._id === formData.course)
      const feeStructureSnapshot = course?.fees?.feeStructure || {
        type: 'lumpsum',
        numberOfInstallments: 1
      }
      
      const payload = {
        student: studentId,
        course: formData.course,
        batch: formData.batch,
        admissionDate: formData.admissionDate,
        fees: {
          total,
          paid,
          pending: total - paid - discount - scholarship,
          discount,
          scholarship,
          feeStructureSnapshot
        },
        status: formData.status
      }
      
      if (editingAdmission) {
        await api.put(`/admissions/${editingAdmission._id}`, payload)
        toast.success('Admission updated successfully')
      } else {
        // Use FormData for file upload
        const formDataToSend = new FormData()
        formDataToSend.append('student', studentId)
        formDataToSend.append('course', formData.course)
        formDataToSend.append('batch', formData.batch)
        formDataToSend.append('fees[total]', total.toString())
        formDataToSend.append('fees[paid]', paid.toString())
        formDataToSend.append('fees[pending]', (total - paid - discount - scholarship).toString())
        formDataToSend.append('fees[discount]', discount.toString())
        formDataToSend.append('fees[scholarship]', scholarship.toString())
        formDataToSend.append('fees[feeStructureSnapshot][type]', feeStructureSnapshot.type)
        formDataToSend.append('fees[feeStructureSnapshot][numberOfInstallments]', feeStructureSnapshot.numberOfInstallments?.toString() || '1')
        formDataToSend.append('admissionDate', formData.admissionDate)
        formDataToSend.append('status', formData.status)

        // Get photo file from input
        const photoInput = document.getElementById('photo') as HTMLInputElement
        if (photoInput.files && photoInput.files[0]) {
          formDataToSend.append('photo', photoInput.files[0])
        }

        await api.post('/admissions', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        toast.success('Admission created successfully')
      }
      setDialogOpen(false)
      fetchAdmissions()
      fetchStudents()
    } catch (error) {
      toast.error('Error saving admission')
      console.error('Error saving admission:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleStudentSourceChange = (source: 'existing' | 'enquiry') => {
    setStudentSource(source)
    setFormData({
      ...formData,
      student: '',
      enquiry: '',
      name: '',
      phone: '',
      email: '',
      password: '',
      photo: ''
    })
  }

  const handleEnquiryChange = async (enquiryId: string) => {
    const enquiry = enquiries.find(e => e._id === enquiryId)
    if (enquiry) {
      setFormData({
        ...formData,
        enquiry: enquiryId,
        name: enquiry.name,
        phone: enquiry.phone,
        email: enquiry.email || '',
        course: enquiry.courseInterest?._id || ''
      })
    }
  }

  const handleStudentChange = (studentId: string) => {
    const student = students.find(s => s._id === studentId)
    if (student) {
      setFormData({
        ...formData,
        student: studentId,
        name: student.name,
        phone: student.phone,
        email: student.email
      })
    }
  }

  const handleCourseChange = (courseId: string) => {
    const course = courses.find(c => c._id === courseId)
    if (course) {
      const feeStructure = course.fees?.feeStructure
      let totalFees = course.fees?.actual || 0
      
      setFormData({
        ...formData,
        course: courseId,
        feesTotal: totalFees.toString(),
        feesPaid: feeStructure?.type === 'installments' ? feeStructure.firstInstallmentAmount?.toString() || '0' : '0'
      })
    }
  }

  const admissionFilters = [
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
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
        { value: 'dropped', label: 'Dropped' },
        { value: 'terminated', label: 'Terminated' },
      ],
    },
  ]

  const table = useTableState(admissions, {
    pageSize: 10,
    filters: admissionFilters,
    searchFn: (item, q) =>
      [item.enrollmentNumber, item.student?.name, item.student?.email, item.course?.name, item.batch?.batchName]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admissions</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Admission
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Admissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by enrollment no, student, course or batch..."
            filters={admissionFilters}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Enrollment No</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fees Paid</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No admissions found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((admission) => (
                <TableRow key={admission._id}>
                  <TableCell>{admission.enrollmentNumber}</TableCell>
                  <TableCell>{admission.student?.name}</TableCell>
                  <TableCell>{admission.course?.name}</TableCell>
                  <TableCell>{admission.batch?.batchName}</TableCell>
                  <TableCell className="capitalize">{admission.status}</TableCell>
                  <TableCell>₹{admission.fees.paid} / ₹{admission.fees.total}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(admission)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(admission._id)}>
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
              <DialogTitle>{editingAdmission ? 'Edit Admission' : 'New Admission'}</DialogTitle>
              <DialogDescription>
                {editingAdmission ? 'Update admission details' : 'Enroll a new student'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="admission-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              {!editingAdmission && (
                <div className="flex space-x-4 mb-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="studentSource"
                      value="existing"
                      checked={studentSource === 'existing'}
                      onChange={() => handleStudentSourceChange('existing')}
                      className="mr-2"
                    />
                    Existing Student
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="studentSource"
                      value="enquiry"
                      checked={studentSource === 'enquiry'}
                      onChange={() => handleStudentSourceChange('enquiry')}
                      className="mr-2"
                    />
                    From Enquiry
                  </label>
                </div>
              )}

              {studentSource === 'existing' ? (
                <div>
                  <Label htmlFor="student">Student *</Label>
                  <select
                    id="student"
                    name="student"
                    value={formData.student}
                    onChange={(e) => handleStudentChange(e.target.value)}
                    required
                    disabled={!!editingAdmission}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="">Select Student</option>
                    {students.map((student) => (
                      <option key={student._id} value={student._id}>{student.name} ({student.email})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <div>
                    <Label htmlFor="enquiry">Enquiry *</Label>
                    <select
                      id="enquiry"
                      name="enquiry"
                      value={formData.enquiry}
                      onChange={(e) => handleEnquiryChange(e.target.value)}
                      required
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="">Select Enquiry</option>
                      {enquiries.filter(e => e.status === 'new' || e.status === 'follow_up').map((enquiry) => (
                        <option key={enquiry._id} value={enquiry._id}>{enquiry.name} - {enquiry.phone}</option>
                      ))}
                    </select>
                  </div>
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Student Details</h3>
                    <div className="grid grid-cols-2 gap-4">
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
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="password">Password *</Label>
                        <Input
                          id="password"
                          name="password"
                          type="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}
              <div>
                <Label htmlFor="photo">Student Photo</Label>
                <Input
                  id="photo"
                  name="photo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setFormData({ ...formData, photo: file.name })
                    }
                  }}
                />
              </div>
              <div>
                <Label htmlFor="course">Course *</Label>
                <select
                  id="course"
                  name="course"
                  value={formData.course}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  required
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>{course.name} - ₹{course.fees.actual} ({course.fees.feeStructure?.type || 'lumpsum'})</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="batch">Batch *</Label>
                <select
                  id="batch"
                  name="batch"
                  value={formData.batch}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Batch</option>
                  {batches.map((batch) => (
                    <option key={batch._id} value={batch._id}>{batch.batchName}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="admissionDate">Admission Date</Label>
                <Input
                  id="admissionDate"
                  name="admissionDate"
                  type="date"
                  value={formData.admissionDate}
                  onChange={handleInputChange}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="feesTotal">Total Fees *</Label>
                  <Input
                    id="feesTotal"
                    name="feesTotal"
                    type="number"
                    value={formData.feesTotal}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="feesPaid">Fees Paid</Label>
                  <Input
                    id="feesPaid"
                    name="feesPaid"
                    type="number"
                    value={formData.feesPaid}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discount">Discount</Label>
                  <Input
                    id="discount"
                    name="discount"
                    type="number"
                    value={formData.discount}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="scholarship">Scholarship</Label>
                  <Input
                    id="scholarship"
                    name="scholarship"
                    type="number"
                    value={formData.scholarship}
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
                  <option value="completed">Completed</option>
                  <option value="dropped">Dropped</option>
                  <option value="terminated">Terminated</option>
                </select>
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="admission-form">{editingAdmission ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
