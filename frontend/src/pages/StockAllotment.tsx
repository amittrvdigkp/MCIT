import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import { TableToolbar } from '@/components/ui/table-toolbar'
import { Pagination } from '@/components/ui/pagination'
import { useTableState } from '@/hooks/useTableState'
import { useAuth } from '@/contexts/AuthContext'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending Return' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'not_required', label: 'Return Not Required' },
  { value: 'returned', label: 'Returned' },
]

function getAllotmentStatus(txn: any): string {
  if (txn.actualReturnDate) return 'returned'
  if (!txn.returnExpected) return 'not_required'
  if (txn.returnDate && new Date(txn.returnDate) < new Date(new Date().toDateString())) {
    return 'overdue'
  }
  return 'pending'
}

export default function StockAllotment() {
  const { hasPermission } = useAuth()
  const canManage = hasPermission('stock:update')

  const [transactions, setTransactions] = useState<any[]>([])
  const [items, setItems] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    issuedTo: '',
    item: '',
    quantity: '1',
    issuedFor: '',
    returnPolicy: 'not_required',
    returnDate: '',
    notes: ''
  })

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    try {
      const [txnRes, itemsRes, admRes] = await Promise.all([
        api.get('/stock/transactions?type=out'),
        api.get('/stock/items'),
        api.get('/admissions')
      ])
      setTransactions(txnRes.data.data || [])
      setItems(itemsRes.data.data || [])

      // Build unique student list from admissions
      const seen = new Set<string>()
      const studentList: any[] = []
      ;(admRes.data.data || []).forEach((adm: any) => {
        const s = adm.student
        if (s?._id && !seen.has(s._id)) {
          seen.add(s._id)
          studentList.push({
            id: s._id,
            name: s.name,
            enrollmentNumber: adm.enrollmentNumber,
            course: adm.course?.name
          })
        }
      })
      setStudents(studentList)
    } catch (error) {
      console.error('Error fetching allotment data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setFormData({
      issuedTo: '',
      item: '',
      quantity: '1',
      issuedFor: '',
      returnPolicy: 'not_required',
      returnDate: '',
      notes: ''
    })
    setDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post(`/stock/items/${formData.item}/issue`, {
        issuedTo: formData.issuedTo,
        issuedFor: formData.issuedFor || undefined,
        quantity: parseInt(formData.quantity) || 1,
        returnExpected: formData.returnPolicy === 'required',
        returnDate: formData.returnPolicy === 'required' ? formData.returnDate || undefined : undefined,
        notes: formData.notes || undefined
      })
      toast.success('Item allotted successfully')
      setDialogOpen(false)
      fetchAll()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error allotting item')
      console.error('Error allotting item:', error)
    }
  }

  const handleReturn = async (txn: any) => {
    if (!confirm(`Mark "${txn.item?.name}" as returned by ${txn.issuedTo?.name}?`)) return
    try {
      await api.post(`/stock/items/${txn.item?._id}/return`, {
        transactionId: txn._id
      })
      toast.success('Item marked as returned')
      fetchAll()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error returning item')
      console.error('Error returning item:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const selectedItem = items.find((i) => i._id === formData.item)
  const maxQty = selectedItem?.quantity ?? 0

  const allotmentFilters = [
    {
      key: 'studentFilter',
      label: 'Student',
      options: students.map((s) => ({ value: s.id, label: s.name })),
      getValue: (item: any) => item.issuedTo?._id || item.issuedTo || '',
    },
    {
      key: 'itemFilter',
      label: 'Item',
      options: items.map((i) => ({ value: i._id, label: i.name })),
      getValue: (item: any) => item.item?._id || item.item || '',
    },
    {
      key: 'status',
      label: 'Status',
      options: STATUS_OPTIONS,
      getValue: (item: any) => getAllotmentStatus(item),
    },
  ]

  const table = useTableState(transactions, {
    pageSize: 10,
    filters: allotmentFilters,
    searchFn: (item, q) =>
      [item.item?.name, item.item?.code, item.issuedTo?.name, item.issuedFor, item.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Stock Allotment</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Allot inventory items to students and track returns</p>
        </div>
        {canManage && (
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Allot Item
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Allotment Records</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by item, student or purpose..."
            filters={allotmentFilters}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Allotted On</TableHead>
                <TableHead>Return Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issued By</TableHead>
                {canManage && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={canManage ? 9 : 8} className="text-center py-8 text-gray-500">
                    No allotments found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((txn) => {
                  const status = getAllotmentStatus(txn)
                  return (
                    <TableRow key={txn._id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{txn.item?.name || '-'}</p>
                          <p className="text-xs text-gray-500">{txn.item?.code}</p>
                        </div>
                      </TableCell>
                      <TableCell>{txn.issuedTo?.name || '-'}</TableCell>
                      <TableCell>{txn.quantity}</TableCell>
                      <TableCell>{txn.issuedFor || '-'}</TableCell>
                      <TableCell>{new Date(txn.transactionDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {txn.returnExpected
                          ? txn.returnDate
                            ? new Date(txn.returnDate).toLocaleDateString()
                            : '-'
                          : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          status === 'returned'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : status === 'overdue'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            : status === 'not_required'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}>
                          {status === 'returned' && txn.actualReturnDate
                            ? `Returned ${new Date(txn.actualReturnDate).toLocaleDateString()}`
                            : status === 'not_required'
                            ? 'Not Required'
                            : status}
                        </span>
                      </TableCell>
                      <TableCell>{txn.performedBy?.name || '-'}</TableCell>
                      {canManage && (
                        <TableCell>
                          {status !== 'returned' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleReturn(txn)}
                              title="Mark as Returned"
                              className="text-green-600 hover:text-green-700"
                            >
                              <Undo2 className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  )
                })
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
              <DialogTitle>Allot Item to Student</DialogTitle>
              <DialogDescription>
                Issue inventory stock to a student and track the return
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="allotment-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="issuedTo">Student *</Label>
                <select
                  id="issuedTo"
                  name="issuedTo"
                  value={formData.issuedTo}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Student</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.enrollmentNumber ? `(${s.enrollmentNumber})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="item">Item *</Label>
                <select
                  id="item"
                  name="item"
                  value={formData.item}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select Item</option>
                  {items
                    .filter((i) => i.quantity > 0)
                    .map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name} ({item.code}) — {item.quantity} {item.unit} available
                      </option>
                    ))}
                </select>
                {selectedItem && (
                  <p className="text-xs text-gray-500 mt-1">
                    {maxQty} {selectedItem.unit} in stock
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    max={maxQty || undefined}
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="issuedFor">Purpose</Label>
                  <Input
                    id="issuedFor"
                    name="issuedFor"
                    value={formData.issuedFor}
                    onChange={handleInputChange}
                    placeholder="e.g. Course books, Lab coat"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="returnPolicy">Return Policy</Label>
                <select
                  id="returnPolicy"
                  name="returnPolicy"
                  value={formData.returnPolicy}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="not_required">Return Not Required</option>
                  <option value="required">Return Required</option>
                </select>
              </div>
              {formData.returnPolicy === 'required' && (
                <div>
                  <Label htmlFor="returnDate">Expected Return Date</Label>
                  <Input
                    id="returnDate"
                    name="returnDate"
                    type="date"
                    value={formData.returnDate}
                    onChange={handleInputChange}
                  />
                </div>
              )}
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
          <Button type="submit" form="allotment-form">Allot Item</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
