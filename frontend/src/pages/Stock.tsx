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

const STOCK_FILTERS = [
  {
    key: 'category',
    label: 'Category',
    options: [
      { value: 'books', label: 'Books' },
      { value: 'stationery', label: 'Stationery' },
      { value: 'lab_equipment', label: 'Lab Equipment' },
      { value: 'certificates', label: 'Certificates' },
      { value: 'id_cards', label: 'ID Cards' },
      { value: 'other', label: 'Other' },
    ],
  },
  {
    key: 'stockStatus',
    label: 'Stock',
    options: [
      { value: 'low', label: 'Low Stock' },
      { value: 'in', label: 'In Stock' },
    ],
    getValue: (item: any) => (item.quantity <= item.minStockLevel ? 'low' : 'in'),
  },
]

export default function Stock() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'books',
    description: '',
    quantity: '',
    unit: 'pcs',
    minStockLevel: '',
    purchasePrice: '',
    sellingPrice: '',
    supplierName: '',
    supplierContact: '',
    supplierEmail: '',
    supplierAddress: '',
    location: '',
    isActive: true
  })

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      const response = await api.get('/stock/items')
      setItems(response.data.data)
    } catch (error) {
      console.error('Error fetching items:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingItem(null)
    setFormData({
      name: '',
      code: '',
      category: 'books',
      description: '',
      quantity: '',
      unit: 'pcs',
      minStockLevel: '',
      purchasePrice: '',
      sellingPrice: '',
      supplierName: '',
      supplierContact: '',
      supplierEmail: '',
      supplierAddress: '',
      location: '',
      isActive: true
    })
    setDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      code: item.code,
      category: item.category,
      description: item.description || '',
      quantity: item.quantity?.toString() || '',
      unit: item.unit,
      minStockLevel: item.minStockLevel?.toString() || '',
      purchasePrice: item.purchasePrice?.toString() || '',
      sellingPrice: item.sellingPrice?.toString() || '',
      supplierName: item.supplier?.name || '',
      supplierContact: item.supplier?.contact || '',
      supplierEmail: item.supplier?.email || '',
      supplierAddress: item.supplier?.address || '',
      location: item.location || '',
      isActive: item.isActive
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return
    try {
      await api.delete(`/stock/items/${id}`)
      toast.success('Item deleted successfully')
      fetchItems()
    } catch (error) {
      toast.error('Error deleting item')
      console.error('Error deleting item:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        category: formData.category,
        description: formData.description,
        quantity: parseInt(formData.quantity) || 0,
        unit: formData.unit,
        minStockLevel: parseInt(formData.minStockLevel) || 10,
        purchasePrice: formData.purchasePrice ? parseFloat(formData.purchasePrice) : undefined,
        sellingPrice: formData.sellingPrice ? parseFloat(formData.sellingPrice) : undefined,
        supplier: {
          name: formData.supplierName,
          contact: formData.supplierContact,
          email: formData.supplierEmail,
          address: formData.supplierAddress
        },
        location: formData.location,
        isActive: formData.isActive
      }
      if (editingItem) {
        await api.put(`/stock/items/${editingItem._id}`, payload)
        toast.success('Item updated successfully')
      } else {
        await api.post('/stock/items', payload)
        toast.success('Item created successfully')
      }
      setDialogOpen(false)
      fetchItems()
    } catch (error) {
      toast.error('Error saving item')
      console.error('Error saving item:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData({ ...formData, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value })
  }

  const table = useTableState(items, {
    pageSize: 10,
    filters: STOCK_FILTERS,
    searchFn: (item, q) =>
      [item.name, item.code, item.category, item.location, item.supplier?.name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Stock & Inventory</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by name, code, category or location..."
            filters={STOCK_FILTERS}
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
                <TableHead>Quantity</TableHead>
                <TableHead>Min Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No items found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.code}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell className="capitalize">{item.category.replace('_', ' ')}</TableCell>
                  <TableCell>{item.quantity} {item.unit}</TableCell>
                  <TableCell>{item.minStockLevel}</TableCell>
                  <TableCell>
                    {item.quantity <= item.minStockLevel ? (
                      <span className="text-red-600 font-medium">Low Stock</span>
                    ) : (
                      <span className="text-green-600">In Stock</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(item)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(item._id)}>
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
              <DialogTitle>{editingItem ? 'Edit Item' : 'New Item'}</DialogTitle>
              <DialogDescription>
                {editingItem ? 'Update inventory item details' : 'Add a new item to inventory'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="stock-form" onSubmit={handleSubmit} className="space-y-4">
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
                <Label htmlFor="category">Category *</Label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="books">Books</option>
                  <option value="stationery">Stationery</option>
                  <option value="lab_equipment">Lab Equipment</option>
                  <option value="certificates">Certificates</option>
                  <option value="id_cards">ID Cards</option>
                  <option value="other">Other</option>
                </select>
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
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    name="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Input
                    id="unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="minStockLevel">Min Stock Level</Label>
                  <Input
                    id="minStockLevel"
                    name="minStockLevel"
                    type="number"
                    value={formData.minStockLevel}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="purchasePrice">Purchase Price</Label>
                  <Input
                    id="purchasePrice"
                    name="purchasePrice"
                    type="number"
                    value={formData.purchasePrice}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="sellingPrice">Selling Price</Label>
                  <Input
                    id="sellingPrice"
                    name="sellingPrice"
                    type="number"
                    value={formData.sellingPrice}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Supplier Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="supplierName">Supplier Name</Label>
                    <Input
                      id="supplierName"
                      name="supplierName"
                      value={formData.supplierName}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="supplierContact">Contact</Label>
                    <Input
                      id="supplierContact"
                      name="supplierContact"
                      value={formData.supplierContact}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label htmlFor="supplierEmail">Email</Label>
                    <Input
                      id="supplierEmail"
                      name="supplierEmail"
                      type="email"
                      value={formData.supplierEmail}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="supplierAddress">Address</Label>
                    <Input
                      id="supplierAddress"
                      name="supplierAddress"
                      value={formData.supplierAddress}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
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
          <Button type="submit" form="stock-form">{editingItem ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
