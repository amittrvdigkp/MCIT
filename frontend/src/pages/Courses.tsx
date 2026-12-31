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

const COURSE_FILTERS = [
  {
    key: 'category',
    label: 'Category',
    options: [
      { value: 'programming', label: 'Programming' },
      { value: 'design', label: 'Design' },
      { value: 'hardware', label: 'Hardware' },
      { value: 'networking', label: 'Networking' },
      { value: 'data_science', label: 'Data Science' },
      { value: 'cloud', label: 'Cloud' },
      { value: 'other', label: 'Other' },
    ],
  },
  {
    key: 'isActive',
    label: 'Status',
    options: [
      { value: 'true', label: 'Active' },
      { value: 'false', label: 'Inactive' },
    ],
    getValue: (item: any) => String(item.isActive),
  },
]

export default function Courses() {
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    durationValue: '',
    durationUnit: 'months',
    feesActual: '',
    feesDiscounted: '',
    feeStructureType: 'lumpsum',
    numberOfInstallments: '1',
    firstInstallmentAmount: '',
    otherInstallmentAmount: '',
    category: 'programming',
    certificationType: 'certificate',
    eligibility: '',
    prerequisites: '',
    careerOpportunities: '',
    isActive: true
  })

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses')
      setCourses(response.data.data)
    } catch (error) {
      console.error('Error fetching courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingCourse(null)
    setFormData({
      name: '',
      code: '',
      description: '',
      durationValue: '',
      durationUnit: 'months',
      feesActual: '',
      feesDiscounted: '',
      feeStructureType: 'lumpsum',
      numberOfInstallments: '1',
      firstInstallmentAmount: '',
      otherInstallmentAmount: '',
      category: 'programming',
      certificationType: 'certificate',
      eligibility: '',
      prerequisites: '',
      careerOpportunities: '',
      isActive: true
    })
    setDialogOpen(true)
  }

  const handleEdit = (course: any) => {
    setEditingCourse(course)
    setFormData({
      name: course.name,
      code: course.code,
      description: course.description || '',
      durationValue: course.duration.value.toString(),
      durationUnit: course.duration.unit,
      feesActual: course.fees.actual.toString(),
      feesDiscounted: course.fees.discounted?.toString() || '',
      feeStructureType: course.fees.feeStructure?.type || 'lumpsum',
      numberOfInstallments: course.fees.feeStructure?.numberOfInstallments?.toString() || '1',
      firstInstallmentAmount: course.fees.feeStructure?.firstInstallmentAmount?.toString() || '',
      otherInstallmentAmount: course.fees.feeStructure?.otherInstallmentAmount?.toString() || '',
      category: course.category,
      certificationType: course.certificationType,
      eligibility: course.eligibility?.join(', ') || '',
      prerequisites: course.prerequisites?.join(', ') || '',
      careerOpportunities: course.careerOpportunities?.join(', ') || '',
      isActive: course.isActive
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return
    try {
      await api.delete(`/courses/${id}`)
      toast.success('Course deleted successfully')
      fetchCourses()
    } catch (error) {
      toast.error('Error deleting course')
      console.error('Error deleting course:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        description: formData.description,
        duration: {
          value: parseInt(formData.durationValue),
          unit: formData.durationUnit
        },
        fees: {
          actual: parseInt(formData.feesActual),
          discounted: formData.feesDiscounted ? parseInt(formData.feesDiscounted) : undefined,
          feeStructure: {
            type: formData.feeStructureType,
            numberOfInstallments: formData.feeStructureType === 'installments' ? parseInt(formData.numberOfInstallments) : 1,
            firstInstallmentAmount: formData.feeStructureType === 'installments' ? parseInt(formData.firstInstallmentAmount) : undefined,
            otherInstallmentAmount: formData.feeStructureType === 'installments' ? parseInt(formData.otherInstallmentAmount) : undefined
          }
        },
        category: formData.category,
        certificationType: formData.certificationType,
        eligibility: formData.eligibility.split(',').map((e: string) => e.trim()).filter((e: string) => e),
        prerequisites: formData.prerequisites.split(',').map((p: string) => p.trim()).filter((p: string) => p),
        careerOpportunities: formData.careerOpportunities.split(',').map((c: string) => c.trim()).filter((c: string) => c),
        isActive: formData.isActive
      }
      if (editingCourse) {
        await api.put(`/courses/${editingCourse._id}`, payload)
        toast.success('Course updated successfully')
      } else {
        await api.post('/courses', payload)
        toast.success('Course created successfully')
      }
      setDialogOpen(false)
      fetchCourses()
    } catch (error) {
      toast.error('Error saving course')
      console.error('Error saving course:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData({ ...formData, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value })
  }

  const table = useTableState(courses, {
    pageSize: 10,
    filters: COURSE_FILTERS,
    searchFn: (item, q) =>
      [item.name, item.code, item.category, item.description]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Courses</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Course
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Courses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by name, code or category..."
            filters={COURSE_FILTERS}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Fees</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No courses found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((course) => (
                <TableRow key={course._id}>
                  <TableCell>{course.code}</TableCell>
                  <TableCell>{course.name}</TableCell>
                  <TableCell className="capitalize">{course.category}</TableCell>
                  <TableCell>{course.duration.value} {course.duration.unit}</TableCell>
                  <TableCell>₹{course.fees.actual}</TableCell>
                  <TableCell>{course.isActive ? 'Active' : 'Inactive'}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(course)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(course._id)}>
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
              <DialogTitle>{editingCourse ? 'Edit Course' : 'New Course'}</DialogTitle>
              <DialogDescription>
                {editingCourse ? 'Update course details' : 'Add a new course to the catalog'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="course-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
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
                  <Label htmlFor="code">Code *</Label>
                  <Input
                    id="code"
                    name="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="durationValue">Duration Value *</Label>
                  <Input
                    id="durationValue"
                    name="durationValue"
                    type="number"
                    value={formData.durationValue}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="durationUnit">Duration Unit</Label>
                  <select
                    id="durationUnit"
                    name="durationUnit"
                    value={formData.durationUnit}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="feesActual">Actual Fees *</Label>
                  <Input
                    id="feesActual"
                    name="feesActual"
                    type="number"
                    value={formData.feesActual}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="feesDiscounted">Discounted Fees</Label>
                  <Input
                    id="feesDiscounted"
                    name="feesDiscounted"
                    type="number"
                    value={formData.feesDiscounted}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Fee Structure</h3>
                <div>
                  <Label htmlFor="feeStructureType">Fee Type</Label>
                  <select
                    id="feeStructureType"
                    name="feeStructureType"
                    value={formData.feeStructureType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="lumpsum">Lumpsum</option>
                    <option value="installments">Installments</option>
                  </select>
                </div>
                {formData.feeStructureType === 'installments' && (
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div>
                      <Label htmlFor="numberOfInstallments">No. of Installments *</Label>
                      <Input
                        id="numberOfInstallments"
                        name="numberOfInstallments"
                        type="number"
                        value={formData.numberOfInstallments}
                        onChange={handleInputChange}
                        min="1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstInstallmentAmount">First Installment *</Label>
                      <Input
                        id="firstInstallmentAmount"
                        name="firstInstallmentAmount"
                        type="number"
                        value={formData.firstInstallmentAmount}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <Label htmlFor="otherInstallmentAmount">Other Installments *</Label>
                      <Input
                        id="otherInstallmentAmount"
                        name="otherInstallmentAmount"
                        type="number"
                        value={formData.otherInstallmentAmount}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="programming">Programming</option>
                    <option value="design">Design</option>
                    <option value="hardware">Hardware</option>
                    <option value="networking">Networking</option>
                    <option value="data_science">Data Science</option>
                    <option value="cloud">Cloud</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="certificationType">Certification Type</Label>
                  <select
                    id="certificationType"
                    name="certificationType"
                    value={formData.certificationType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="certificate">Certificate</option>
                    <option value="diploma">Diploma</option>
                    <option value="degree">Degree</option>
                    <option value="none">None</option>
                  </select>
                </div>
              </div>
              <div>
                <Label htmlFor="eligibility">Eligibility (comma separated)</Label>
                <Input
                  id="eligibility"
                  name="eligibility"
                  value={formData.eligibility}
                  onChange={handleInputChange}
                  placeholder="e.g., 10th pass, Basic Computer Knowledge"
                />
              </div>
              <div>
                <Label htmlFor="prerequisites">Prerequisites (comma separated)</Label>
                <Input
                  id="prerequisites"
                  name="prerequisites"
                  value={formData.prerequisites}
                  onChange={handleInputChange}
                  placeholder="e.g., Python, JavaScript"
                />
              </div>
              <div>
                <Label htmlFor="careerOpportunities">Career Opportunities (comma separated)</Label>
                <Input
                  id="careerOpportunities"
                  name="careerOpportunities"
                  value={formData.careerOpportunities}
                  onChange={handleInputChange}
                  placeholder="e.g., Web Developer, Software Engineer"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="course-form">{editingCourse ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
