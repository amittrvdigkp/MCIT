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

const CERT_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'issued', label: 'Issued' },
      { value: 'pending', label: 'Pending' },
      { value: 'revoked', label: 'Revoked' },
    ],
  },
]

const MARKSHEET_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'issued', label: 'Issued' },
      { value: 'pending', label: 'Pending' },
      { value: 'revoked', label: 'Revoked' },
    ],
  },
]

export default function Certificates() {
  const [certificates, setCertificates] = useState<any[]>([])
  const [marksheets, setMarksheets] = useState<any[]>([])
  const [recentMarksheets, setRecentMarksheets] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [admissions, setAdmissions] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [marksheetDialogOpen, setMarksheetDialogOpen] = useState(false)
  const [editingCertificate, setEditingCertificate] = useState<any>(null)
  const [editingMarksheet, setEditingMarksheet] = useState<any>(null)
  const [formData, setFormData] = useState({
    student: '',
    admission: '',
    course: '',
    grade: '',
    percentage: '',
    issueDate: new Date().toISOString().split('T')[0],
    completionDate: '',
    template: 'default',
    status: 'issued'
  })
  const [marksheetFormData, setMarksheetFormData] = useState({
    student: '',
    admission: '',
    course: '',
    percentage: '',
    overallGrade: '',
    issueDate: new Date().toISOString().split('T')[0],
    examDate: '',
    status: 'pending'
  })

  useEffect(() => {
    fetchCertificates()
    fetchMarksheets()
    fetchRecentMarksheets()
    fetchStudents()
    fetchAdmissions()
    fetchCourses()
  }, [])

  const fetchCertificates = async () => {
    try {
      const response = await api.get('/certificates/certificates')
      setCertificates(response.data.data)
    } catch (error) {
      console.error('Error fetching certificates:', error)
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

  const fetchMarksheets = async () => {
    try {
      const response = await api.get('/certificates/marksheets')
      setMarksheets(response.data.data || [])
    } catch (error) {
      console.error('Error fetching marksheets:', error)
    }
  }

  const fetchRecentMarksheets = async () => {
    try {
      const response = await api.get('/certificates/marksheets?limit=5')
      setRecentMarksheets(response.data.data || [])
    } catch (error) {
      console.error('Error fetching recent marksheets:', error)
    }
  }

  const handleCreate = () => {
    setEditingCertificate(null)
    setFormData({
      student: '',
      admission: '',
      course: '',
      grade: '',
      percentage: '',
      issueDate: new Date().toISOString().split('T')[0],
      completionDate: '',
      template: 'default',
      status: 'issued'
    })
    setDialogOpen(true)
  }

  const handleEdit = (cert: any) => {
    setEditingCertificate(cert)
    setFormData({
      student: cert.student?._id || '',
      admission: cert.admission?._id || '',
      course: cert.course?._id || '',
      grade: cert.grade || '',
      percentage: cert.percentage?.toString() || '',
      issueDate: cert.issueDate ? cert.issueDate.split('T')[0] : new Date().toISOString().split('T')[0],
      completionDate: cert.completionDate ? cert.completionDate.split('T')[0] : '',
      template: cert.template,
      status: cert.status
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate?')) return
    try {
      await api.delete(`/certificates/certificates/${id}`)
      toast.success('Certificate deleted successfully')
      fetchCertificates()
    } catch (error) {
      toast.error('Error deleting certificate')
      console.error('Error deleting certificate:', error)
    }
  }

  const handleViewPDF = async (id: string) => {
    try {
      const response = await api.get(`/certificates/certificates/${id}/pdf`)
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
      const response = await api.get(`/certificates/certificates/${id}/pdf`)
      const pdfPath = response.data.pdfPath
      const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'
      const printWindow = window.open(`${baseUrl}${pdfPath}`, '_blank')
      printWindow?.print()
    } catch (error) {
      toast.error('Error generating PDF')
      console.error('Error generating PDF:', error)
    }
  }

  const handleViewMarksheetPDF = async (id: string) => {
    try {
      const response = await api.get(`/certificates/marksheets/${id}/pdf`)
      const pdfPath = response.data.pdfPath
      const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'
      window.open(`${baseUrl}${pdfPath}`, '_blank')
    } catch (error) {
      toast.error('Error generating PDF')
      console.error('Error generating PDF:', error)
    }
  }

  const handlePrintMarksheetPDF = async (id: string) => {
    try {
      const response = await api.get(`/certificates/marksheets/${id}/pdf`)
      const pdfPath = response.data.pdfPath
      const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'
      const printWindow = window.open(`${baseUrl}${pdfPath}`, '_blank')
      printWindow?.print()
    } catch (error) {
      toast.error('Error generating PDF')
      console.error('Error generating PDF:', error)
    }
  }

  const handleIssueMarksheet = async (id: string) => {
    try {
      await api.put(`/certificates/marksheets/${id}/issue`)
      toast.success('Marksheet issued successfully')
      fetchMarksheets()
      fetchRecentMarksheets()
    } catch (error) {
      toast.error('Error issuing marksheet')
      console.error('Error issuing marksheet:', error)
    }
  }

  const handleCreateMarksheet = () => {
    setEditingMarksheet(null)
    setMarksheetFormData({
      student: '',
      admission: '',
      course: '',
      percentage: '',
      overallGrade: '',
      issueDate: new Date().toISOString().split('T')[0],
      examDate: '',
      status: 'pending'
    })
    setMarksheetDialogOpen(true)
  }

  const handleEditMarksheet = (marksheet: any) => {
    setEditingMarksheet(marksheet)
    setMarksheetFormData({
      student: marksheet.student?._id || '',
      admission: marksheet.admission?._id || '',
      course: marksheet.course?._id || '',
      percentage: marksheet.percentage?.toString() || '',
      overallGrade: marksheet.overallGrade || '',
      issueDate: marksheet.issueDate ? marksheet.issueDate.split('T')[0] : new Date().toISOString().split('T')[0],
      examDate: marksheet.examDate ? marksheet.examDate.split('T')[0] : '',
      status: marksheet.status
    })
    setMarksheetDialogOpen(true)
  }

  const handleDeleteMarksheet = async (id: string) => {
    if (!confirm('Are you sure you want to delete this marksheet?')) return
    try {
      await api.delete(`/certificates/marksheets/${id}`)
      toast.success('Marksheet deleted successfully')
      fetchMarksheets()
      fetchRecentMarksheets()
    } catch (error) {
      toast.error('Error deleting marksheet')
      console.error('Error deleting marksheet:', error)
    }
  }

  const handleMarksheetSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        student: marksheetFormData.student,
        admission: marksheetFormData.admission,
        course: marksheetFormData.course,
        percentage: marksheetFormData.percentage ? parseFloat(marksheetFormData.percentage) : undefined,
        overallGrade: marksheetFormData.overallGrade,
        issueDate: marksheetFormData.issueDate,
        examDate: marksheetFormData.examDate || undefined,
        status: marksheetFormData.status
      }
      if (editingMarksheet) {
        await api.put(`/certificates/marksheets/${editingMarksheet._id}`, payload)
        toast.success('Marksheet updated successfully')
      } else {
        await api.post('/certificates/marksheets', payload)
        toast.success('Marksheet created successfully')
      }
      setMarksheetDialogOpen(false)
      fetchMarksheets()
      fetchRecentMarksheets()
    } catch (error) {
      toast.error('Error saving marksheet')
      console.error('Error saving marksheet:', error)
    }
  }

  const handleMarksheetInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setMarksheetFormData({ ...marksheetFormData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        student: formData.student,
        admission: formData.admission,
        course: formData.course,
        grade: formData.grade,
        percentage: formData.percentage ? parseFloat(formData.percentage) : undefined,
        issueDate: formData.issueDate,
        completionDate: formData.completionDate || undefined,
        template: formData.template,
        status: formData.status
      }
      if (editingCertificate) {
        await api.put(`/certificates/certificates/${editingCertificate._id}`, payload)
        toast.success('Certificate updated successfully')
      } else {
        await api.post('/certificates/certificates', payload)
        toast.success('Certificate created successfully')
      }
      setDialogOpen(false)
      fetchCertificates()
    } catch (error) {
      toast.error('Error saving certificate')
      console.error('Error saving certificate:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const certTable = useTableState(certificates, {
    pageSize: 10,
    filters: CERT_FILTERS,
    searchFn: (item, q) =>
      [item.certificateNumber, item.student?.name, item.course?.name, item.grade]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  const marksheetTable = useTableState(marksheets, {
    pageSize: 10,
    filters: MARKSHEET_FILTERS,
    searchFn: (item, q) =>
      [item.marksheetNumber, item.student?.name, item.course?.name, item.overallGrade]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Certificates & Marksheets</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCreateMarksheet}>
            <Plus className="h-4 w-4 mr-2" />
            Create Marksheet
          </Button>
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Issue Certificate
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Marksheets Feed</CardTitle>
        </CardHeader>
        <CardContent>
          {recentMarksheets.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No recent marksheets</p>
          ) : (
            <div className="space-y-3">
              {recentMarksheets.map((marksheet) => (
                <div key={marksheet._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      marksheet.status === 'issued' 
                        ? 'bg-green-100 text-green-800' 
                        : marksheet.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      <span className="text-xs font-bold">{marksheet.percentage}%</span>
                    </div>
                    <div>
                      <p className="font-medium">{marksheet.student?.name || 'Unknown'}</p>
                      <p className="text-sm text-gray-500">{marksheet.course?.name || 'Unknown Course'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-medium capitalize">{marksheet.status}</p>
                      <p className="text-xs text-gray-500">Grade: {marksheet.overallGrade}</p>
                    </div>
                    {marksheet.status !== 'issued' && (
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleIssueMarksheet(marksheet._id)} 
                        title="Issue Marksheet"
                        className="text-green-600 hover:text-green-700"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Issued Certificates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={certTable.search}
            onSearchChange={certTable.setSearch}
            searchPlaceholder="Search by certificate no, student or course..."
            filters={CERT_FILTERS}
            filterValues={certTable.filterValues}
            onFilterChange={certTable.setFilter}
            onReset={certTable.resetFilters}
            hasActiveFilters={certTable.hasActiveFilters}
            total={certTable.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Certificate No</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {certTable.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No certificates found
                  </TableCell>
                </TableRow>
              ) : (
                certTable.paginated.map((cert) => (
                <TableRow key={cert._id}>
                  <TableCell>{cert.certificateNumber}</TableCell>
                  <TableCell>{cert.student?.name}</TableCell>
                  <TableCell>{cert.course?.name}</TableCell>
                  <TableCell>{cert.grade || '-'}</TableCell>
                  <TableCell>{new Date(cert.issueDate).toLocaleDateString()}</TableCell>
                  <TableCell className="capitalize">{cert.status}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleViewPDF(cert._id)} title="View PDF">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handlePrintPDF(cert._id)} title="Print PDF">
                        <Printer className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(cert)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(cert._id)}>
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
            page={certTable.page}
            totalPages={certTable.totalPages}
            total={certTable.total}
            pageSize={certTable.pageSize}
            onPageChange={certTable.setPage}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Issued Marksheets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={marksheetTable.search}
            onSearchChange={marksheetTable.setSearch}
            searchPlaceholder="Search by marksheet no, student or course..."
            filters={MARKSHEET_FILTERS}
            filterValues={marksheetTable.filterValues}
            onFilterChange={marksheetTable.setFilter}
            onReset={marksheetTable.resetFilters}
            hasActiveFilters={marksheetTable.hasActiveFilters}
            total={marksheetTable.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Marksheet No</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Percentage</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {marksheetTable.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    No marksheets found
                  </TableCell>
                </TableRow>
              ) : (
                marksheetTable.paginated.map((marksheet) => (
                <TableRow key={marksheet._id}>
                  <TableCell>{marksheet.marksheetNumber}</TableCell>
                  <TableCell>{marksheet.student?.name}</TableCell>
                  <TableCell>{marksheet.course?.name}</TableCell>
                  <TableCell>{marksheet.percentage}%</TableCell>
                  <TableCell>{marksheet.overallGrade}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      marksheet.status === 'issued' 
                        ? 'bg-green-100 text-green-800' 
                        : marksheet.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {marksheet.status}
                    </span>
                  </TableCell>
                  <TableCell>{marksheet.issuedDate ? new Date(marksheet.issuedDate).toLocaleDateString() : '-'}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      {marksheet.status !== 'issued' && (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => handleIssueMarksheet(marksheet._id)} 
                          title="Issue Marksheet"
                          className="text-green-600 hover:text-green-700"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => handleEditMarksheet(marksheet)} title="Edit Marksheet">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDeleteMarksheet(marksheet._id)} title="Delete Marksheet">
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleViewMarksheetPDF(marksheet._id)} title="View PDF">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handlePrintMarksheetPDF(marksheet._id)} title="Print PDF">
                        <Printer className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <Pagination
            page={marksheetTable.page}
            totalPages={marksheetTable.totalPages}
            total={marksheetTable.total}
            pageSize={marksheetTable.pageSize}
            onPageChange={marksheetTable.setPage}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>{editingCertificate ? 'Edit Certificate' : 'Issue Certificate'}</DialogTitle>
              <DialogDescription>
                {editingCertificate ? 'Update certificate details' : 'Generate a new student certificate'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="certificate-form" onSubmit={handleSubmit} className="space-y-4">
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="grade">Grade</Label>
                  <Input
                    id="grade"
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="percentage">Percentage</Label>
                  <Input
                    id="percentage"
                    name="percentage"
                    type="number"
                    value={formData.percentage}
                    onChange={handleInputChange}
                  />
                </div>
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
                  <Label htmlFor="completionDate">Completion Date</Label>
                  <Input
                    id="completionDate"
                    name="completionDate"
                    type="date"
                    value={formData.completionDate}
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
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="issued">Issued</option>
                  <option value="reprinted">Reprinted</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="certificate-form">{editingCertificate ? 'Update' : 'Issue'}</Button>
        </DialogFooter>
      </Dialog>

      <Dialog open={marksheetDialogOpen} onOpenChange={setMarksheetDialogOpen}>
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>{editingMarksheet ? 'Edit Marksheet' : 'Create Marksheet'}</DialogTitle>
              <DialogDescription>
                {editingMarksheet ? 'Update marksheet details' : 'Generate a new student marksheet'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setMarksheetDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="marksheet-form" onSubmit={handleMarksheetSubmit} className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="marksheetStudent">Student *</Label>
                <select
                  id="marksheetStudent"
                  name="student"
                  value={marksheetFormData.student}
                  onChange={handleMarksheetInputChange}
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
                <Label htmlFor="marksheetAdmission">Admission *</Label>
                <select
                  id="marksheetAdmission"
                  name="admission"
                  value={marksheetFormData.admission}
                  onChange={handleMarksheetInputChange}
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
                <Label htmlFor="marksheetCourse">Course *</Label>
                <select
                  id="marksheetCourse"
                  name="course"
                  value={marksheetFormData.course}
                  onChange={handleMarksheetInputChange}
                  required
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
                  <Label htmlFor="percentage">Percentage *</Label>
                  <Input
                    id="percentage"
                    name="percentage"
                    type="number"
                    step="0.01"
                    value={marksheetFormData.percentage}
                    onChange={handleMarksheetInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="overallGrade">Overall Grade *</Label>
                  <Input
                    id="overallGrade"
                    name="overallGrade"
                    value={marksheetFormData.overallGrade}
                    onChange={handleMarksheetInputChange}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="issueDate">Issue Date</Label>
                  <Input
                    id="issueDate"
                    name="issueDate"
                    type="date"
                    value={marksheetFormData.issueDate}
                    onChange={handleMarksheetInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="examDate">Exam Date</Label>
                  <Input
                    id="examDate"
                    name="examDate"
                    type="date"
                    value={marksheetFormData.examDate}
                    onChange={handleMarksheetInputChange}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  name="status"
                  value={marksheetFormData.status}
                  onChange={handleMarksheetInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="pending">Pending</option>
                  <option value="issued">Issued</option>
                  <option value="reprinted">Reprinted</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setMarksheetDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="marksheet-form">{editingMarksheet ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
