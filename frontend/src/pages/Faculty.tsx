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

export default function Faculty() {
  const [faculty, setFaculty] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingFaculty, setEditingFaculty] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    qualification: '',
    specialization: '',
    experience: '',
    joiningDate: '',
    salary: '',
    branch: '',
    isActive: true
  })

  useEffect(() => {
    fetchFaculty()
    fetchBranches()
  }, [])

  const fetchFaculty = async () => {
    try {
      const response = await api.get('/admin/users?role=faculty')
      setFaculty(response.data.data || [])
    } catch (error) {
      console.error('Error fetching faculty:', error)
    } finally {
      setLoading(false)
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
    setEditingFaculty(null)
    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      qualification: '',
      specialization: '',
      experience: '',
      joiningDate: '',
      salary: '',
      branch: '',
      isActive: true
    })
    setDialogOpen(true)
  }

  const handleEdit = (facultyMember: any) => {
    setEditingFaculty(facultyMember)
    setFormData({
      name: facultyMember.name,
      email: facultyMember.email,
      phone: facultyMember.phone,
      password: '',
      qualification: facultyMember.qualification || '',
      specialization: facultyMember.specialization || '',
      experience: facultyMember.experience?.toString() || '',
      joiningDate: facultyMember.joiningDate ? facultyMember.joiningDate.split('T')[0] : '',
      salary: facultyMember.salary?.toString() || '',
      branch: facultyMember.branch?._id || '',
      isActive: facultyMember.isActive
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this faculty member?')) return
    try {
      await api.delete(`/admin/users/${id}`)
      toast.success('Faculty deleted successfully')
      fetchFaculty()
    } catch (error) {
      toast.error('Error deleting faculty')
      console.error('Error deleting faculty:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: 'faculty',
        qualification: formData.qualification,
        specialization: formData.specialization,
        experience: formData.experience ? parseInt(formData.experience) : undefined,
        joiningDate: formData.joiningDate,
        salary: formData.salary ? parseInt(formData.salary) : undefined,
        branch: formData.branch,
        isActive: formData.isActive
      }
      
      if (formData.password) {
        payload.password = formData.password
      }
      
      if (editingFaculty) {
        await api.put(`/admin/users/${editingFaculty._id}`, payload)
        toast.success('Faculty updated successfully')
      } else {
        if (!formData.password) {
          alert('Password is required for new faculty')
          return
        }
        await api.post('/auth/register', payload)
        toast.success('Faculty created successfully')
      }
      setDialogOpen(false)
      fetchFaculty()
    } catch (error) {
      toast.error('Error saving faculty')
      console.error('Error saving faculty:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData({ ...formData, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value })
  }

  const facultyFilters = [
    {
      key: 'branchFilter',
      label: 'Branch',
      options: branches.map((b) => ({ value: b._id, label: b.name })),
      getValue: (item: any) => item.branch?._id || item.branch || '',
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

  const table = useTableState(faculty, {
    pageSize: 10,
    filters: facultyFilters,
    searchFn: (item, q) =>
      [item.name, item.email, item.phone, item.qualification, item.specialization, item.branch?.name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Faculty</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Faculty
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Faculty</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by name, email, phone or specialization..."
            filters={facultyFilters}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Qualification</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>Experience</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    No faculty found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((facultyMember) => (
                <TableRow key={facultyMember._id}>
                  <TableCell>{facultyMember.name}</TableCell>
                  <TableCell>{facultyMember.email}</TableCell>
                  <TableCell>{facultyMember.phone}</TableCell>
                  <TableCell>{facultyMember.qualification}</TableCell>
                  <TableCell>{facultyMember.specialization}</TableCell>
                  <TableCell>{facultyMember.experience} yrs</TableCell>
                  <TableCell>{facultyMember.branch?.name}</TableCell>
                  <TableCell>{facultyMember.isActive ? 'Active' : 'Inactive'}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(facultyMember)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(facultyMember._id)}>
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
              <DialogTitle>{editingFaculty ? 'Edit Faculty' : 'New Faculty'}</DialogTitle>
              <DialogDescription>
                {editingFaculty ? 'Update faculty member details' : 'Add a new faculty member'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="faculty-form" onSubmit={handleSubmit} className="space-y-4">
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
              </div>
              <div className="grid grid-cols-2 gap-4">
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
                  <Label htmlFor="password">{editingFaculty ? 'New Password' : 'Password *'}</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required={!editingFaculty}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="qualification">Qualification</Label>
                  <Input
                    id="qualification"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleInputChange}
                    placeholder="e.g., B.Tech, MCA, PhD"
                  />
                </div>
                <div>
                  <Label htmlFor="specialization">Specialization</Label>
                  <Input
                    id="specialization"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleInputChange}
                    placeholder="e.g., Web Development, Data Science"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="experience">Experience (years)</Label>
                  <Input
                    id="experience"
                    name="experience"
                    type="number"
                    value={formData.experience}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="salary">Salary</Label>
                  <Input
                    id="salary"
                    name="salary"
                    type="number"
                    value={formData.salary}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="joiningDate">Joining Date</Label>
                  <Input
                    id="joiningDate"
                    name="joiningDate"
                    type="date"
                    value={formData.joiningDate}
                    onChange={handleInputChange}
                  />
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
          <Button type="submit" form="faculty-form">{editingFaculty ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
