import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const PERMISSION_GROUPS = [
  {
    module: 'Dashboard',
    permissions: [
      { value: 'dashboard:view', label: 'View Dashboard' }
    ]
  },
  {
    module: 'Enquiries',
    permissions: [
      { value: 'enquiries:view', label: 'View' },
      { value: 'enquiries:create', label: 'Create' },
      { value: 'enquiries:update', label: 'Update' },
      { value: 'enquiries:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Courses',
    permissions: [
      { value: 'courses:view', label: 'View' },
      { value: 'courses:create', label: 'Create' },
      { value: 'courses:update', label: 'Update' },
      { value: 'courses:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Admissions',
    permissions: [
      { value: 'admissions:view', label: 'View' },
      { value: 'admissions:create', label: 'Create' },
      { value: 'admissions:update', label: 'Update' },
      { value: 'admissions:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Fees',
    permissions: [
      { value: 'fees:view', label: 'View' },
      { value: 'fees:create', label: 'Create' },
      { value: 'fees:update', label: 'Update' },
      { value: 'fees:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Stock',
    permissions: [
      { value: 'stock:view', label: 'View' },
      { value: 'stock:create', label: 'Create' },
      { value: 'stock:update', label: 'Update' },
      { value: 'stock:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Certificates',
    permissions: [
      { value: 'certificates:view', label: 'View' },
      { value: 'certificates:create', label: 'Create' },
      { value: 'certificates:update', label: 'Update' },
      { value: 'certificates:delete', label: 'Delete' }
    ]
  },
  {
    module: 'ID Cards',
    permissions: [
      { value: 'idcards:view', label: 'View' },
      { value: 'idcards:create', label: 'Create' },
      { value: 'idcards:update', label: 'Update' },
      { value: 'idcards:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Attendance',
    permissions: [
      { value: 'attendance:view', label: 'View' },
      { value: 'attendance:create', label: 'Create' },
      { value: 'attendance:update', label: 'Update' },
      { value: 'attendance:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Batches',
    permissions: [
      { value: 'batches:view', label: 'View' },
      { value: 'batches:create', label: 'Create' },
      { value: 'batches:update', label: 'Update' },
      { value: 'batches:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Branches',
    permissions: [
      { value: 'branches:view', label: 'View' },
      { value: 'branches:create', label: 'Create' },
      { value: 'branches:update', label: 'Update' },
      { value: 'branches:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Faculty',
    permissions: [
      { value: 'faculty:view', label: 'View' },
      { value: 'faculty:create', label: 'Create' },
      { value: 'faculty:update', label: 'Update' },
      { value: 'faculty:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Reports',
    permissions: [
      { value: 'reports:view', label: 'View' },
      { value: 'reports:generate', label: 'Generate' },
      { value: 'reports:export', label: 'Export' }
    ]
  },
  {
    module: 'Tasks',
    permissions: [
      { value: 'tasks:view', label: 'View' },
      { value: 'tasks:create', label: 'Create' },
      { value: 'tasks:update', label: 'Update' },
      { value: 'tasks:delete', label: 'Delete' }
    ]
  },
  {
    module: 'Admin',
    permissions: [
      { value: 'admin:view', label: 'View Admin' },
      { value: 'admin:users:view', label: 'View Users' },
      { value: 'admin:users:create', label: 'Create Users' },
      { value: 'admin:users:update', label: 'Update Users' },
      { value: 'admin:users:delete', label: 'Delete Users' },
      { value: 'admin:settings:view', label: 'View Settings' },
      { value: 'admin:settings:update', label: 'Update Settings' },
      { value: 'admin:audit:view', label: 'View Audit Logs' },
      { value: 'admin:announcements:create', label: 'Create Announcements' },
      { value: 'admin:branches:create', label: 'Create Branches' }
    ]
  }
]

export default function AdminPanel() {
  const [users, setUsers] = useState<any[]>([])
  const [auditLogs, setAuditLogs] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    phone: '',
    branch: '',
    isActive: true,
    permissions: [] as string[]
  })
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    isActive: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  })

  useEffect(() => {
    fetchData()
  }, [filters, pagination.page])

  const fetchData = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)
      if (filters.role) params.append('role', filters.role)
      if (filters.isActive !== '') params.append('isActive', filters.isActive)
      params.append('page', pagination.page.toString())
      params.append('limit', pagination.limit.toString())

      const [usersRes, logsRes, branchesRes] = await Promise.all([
        api.get(`/admin/users?${params.toString()}`),
        api.get('/admin/audit-logs'),
        api.get('/branches')
      ])
      setUsers(usersRes.data.data)
      setPagination({
        ...pagination,
        total: usersRes.data.total,
        pages: usersRes.data.pages
      })
      setAuditLogs(logsRes.data.data)
      setBranches(branchesRes.data.data || [])
    } catch (error) {
      console.error('Error fetching admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingUser(null)
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'student',
      phone: '',
      branch: '',
      isActive: true,
      permissions: []
    })
    setDialogOpen(true)
  }

  const handleEdit = (user: any) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      phone: user.phone,
      branch: user.branch?._id || '',
      isActive: user.isActive,
      permissions: user.permissions || []
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      await api.delete(`/admin/users/${id}`)
      fetchData()
    } catch (error) {
      console.error('Error deleting user:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        phone: formData.phone,
        branch: formData.branch,
        isActive: formData.isActive,
        permissions: formData.permissions
      }
      if (formData.password) {
        (payload as any).password = formData.password
      }
      if (editingUser) {
        await api.put(`/admin/users/${editingUser._id}`, payload)
      } else {
        (payload as any).password = formData.password
        await api.post('/admin/users', payload)
      }
      setDialogOpen(false)
      fetchData()
    } catch (error) {
      console.error('Error saving user:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData({ ...formData, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value })
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-4">
            <Input
              placeholder="Search by name, email, phone..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="max-w-sm"
            />
            <select
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              className="p-2 border rounded"
            >
              <option value="">All Roles</option>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="receptionist">Receptionist</option>
              <option value="branch_admin">Branch Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <select
              value={filters.isActive}
              onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}
              className="p-2 border rounded"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone}</TableCell>
                  <TableCell className="capitalize">{user.role.replace('_', ' ')}</TableCell>
                  <TableCell>{user.isActive ? 'Active' : 'Inactive'}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(user)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(user._id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {pagination.pages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                  disabled={pagination.page === 1}
                >
                  Previous
                </Button>
                <span className="flex items-center px-2">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                  disabled={pagination.page === pagination.pages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
              <DialogDescription>
                {editingUser ? 'Update user details and permissions' : 'Create a new user account'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="user@example.com"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password {!editingUser && '*'}</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder={editingUser ? 'Leave blank to keep current' : 'Minimum 6 characters'}
                    required={!editingUser}
                  />
                </div>
              </div>
            </div>

            {/* Role & Access */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Role & Access</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="role">User Role *</Label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                    className="w-full"
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="branch_admin">Branch Admin</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="faculty">Faculty</option>
                    <option value="accountant">Accountant</option>
                    <option value="student">Student</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <select
                    id="branch"
                    name="branch"
                    value={formData.branch}
                    onChange={handleInputChange}
                    className="w-full"
                  >
                    <option value="">Select Branch</option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>{branch.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center space-x-2 mt-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <Label htmlFor="isActive" className="cursor-pointer">Account is active</Label>
              </div>
            </div>

            {/* Custom Permissions */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Custom Permissions</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Additional permissions beyond role defaults</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/50 dark:bg-gray-800/30">
                {PERMISSION_GROUPS.map((group) => (
                  <div key={group.module} className="space-y-2">
                    <h4 className="font-semibold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wide">{group.module}</h4>
                    <div className="space-y-1.5">
                      {group.permissions.map((perm) => (
                        <label key={perm.value} className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-white dark:hover:bg-gray-700/50 p-1.5 rounded-lg transition-colors">
                          <input
                            type="checkbox"
                            checked={formData.permissions.includes(perm.value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  permissions: [...formData.permissions, perm.value]
                                })
                              } else {
                                setFormData({
                                  ...formData,
                                  permissions: formData.permissions.filter((p) => p !== perm.value)
                                })
                              }
                            }}
                            className="w-4 h-4"
                          />
                          <span className="text-gray-700 dark:text-gray-300">{perm.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            {editingUser ? 'Update User' : 'Create User'}
          </Button>
        </DialogFooter>
      </Dialog>

      <Card>
        <CardHeader>
          <CardTitle>Recent Audit Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.slice(0, 10).map((log) => (
                <TableRow key={log._id}>
                  <TableCell>{log.user?.name}</TableCell>
                  <TableCell className="capitalize">{log.action.replace('_', ' ')}</TableCell>
                  <TableCell>{log.entity}</TableCell>
                  <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
