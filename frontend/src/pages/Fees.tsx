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

const FEE_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'pending', label: 'Pending' },
      { value: 'paid', label: 'Paid' },
      { value: 'overdue', label: 'Overdue' },
      { value: 'waived', label: 'Waived' },
    ],
  },
  {
    key: 'paymentMethod',
    label: 'Method',
    options: [
      { value: 'cash', label: 'Cash' },
      { value: 'card', label: 'Card' },
      { value: 'upi', label: 'UPI' },
      { value: 'bank_transfer', label: 'Bank Transfer' },
      { value: 'cheque', label: 'Cheque' },
    ],
  },
]

export default function Fees() {
  const [fees, setFees] = useState<any[]>([])
  const [admissions, setAdmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingFee, setEditingFee] = useState<any>(null)
  const [formData, setFormData] = useState({
    admission: '',
    paymentType: 'lump_sum',
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'cash',
    transactionId: '',
    dueDate: '',
    lateFee: '',
    penalty: '',
    status: 'paid',
    concession: '',
    concessionReason: ''
  })

  useEffect(() => {
    fetchFees()
    fetchAdmissions()
  }, [])

  const fetchFees = async () => {
    try {
      const response = await api.get('/fees/payments')
      setFees(response.data.data)
    } catch (error) {
      console.error('Error fetching fees:', error)
    } finally {
      setLoading(false)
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

  const handleCreate = () => {
    setEditingFee(null)
    setFormData({
      admission: '',
      paymentType: 'lump_sum',
      amount: '',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'cash',
      transactionId: '',
      dueDate: '',
      lateFee: '',
      penalty: '',
      status: 'paid',
      concession: '',
      concessionReason: ''
    })
    setDialogOpen(true)
  }

  const handleEdit = (fee: any) => {
    setEditingFee(fee)
    setFormData({
      admission: fee.admission?._id || '',
      paymentType: fee.paymentType,
      amount: fee.amount?.toString() || '',
      paymentDate: fee.paymentDate ? fee.paymentDate.split('T')[0] : new Date().toISOString().split('T')[0],
      paymentMethod: fee.paymentMethod,
      transactionId: fee.transactionId || '',
      dueDate: fee.dueDate ? fee.dueDate.split('T')[0] : '',
      lateFee: fee.lateFee?.toString() || '',
      penalty: fee.penalty?.toString() || '',
      status: fee.status,
      concession: fee.concession?.toString() || '',
      concessionReason: fee.concessionReason || ''
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this fee record?')) return
    try {
      await api.delete(`/fees/payments/${id}`)
      toast.success('Fee record deleted successfully')
      fetchFees()
    } catch (error) {
      toast.error('Error deleting fee record')
      console.error('Error deleting fee:', error)
    }
  }

  const handleViewPDF = async (id: string) => {
    try {
      const response = await api.get(`/fees/payments/${id}/pdf`)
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
      const response = await api.get(`/fees/payments/${id}/pdf`)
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
        admission: formData.admission,
        paymentType: formData.paymentType,
        amount: parseInt(formData.amount) || 0,
        paymentDate: formData.paymentDate,
        paymentMethod: formData.paymentMethod,
        transactionId: formData.transactionId || undefined,
        dueDate: formData.dueDate || undefined,
        lateFee: parseInt(formData.lateFee) || 0,
        penalty: parseInt(formData.penalty) || 0,
        status: formData.status,
        concession: parseInt(formData.concession) || 0,
        concessionReason: formData.concessionReason || undefined
      }
      if (editingFee) {
        await api.put(`/fees/payments/${editingFee._id}`, payload)
        toast.success('Payment updated successfully')
      } else {
        await api.post('/fees/payments', payload)
        toast.success('Payment recorded successfully')
      }
      setDialogOpen(false)
      fetchFees()
    } catch (error) {
      toast.error('Error saving payment')
      console.error('Error saving fee:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const table = useTableState(fees, {
    pageSize: 10,
    filters: FEE_FILTERS,
    searchFn: (item, q) =>
      [item.receiptNumber, item.transactionId, item.admission?.enrollmentNumber, item.admission?.student?.name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fee Management</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Record Payment
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fee Payments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by receipt no, enrollment no or student..."
            filters={FEE_FILTERS}
            filterValues={table.filterValues}
            onFilterChange={table.setFilter}
            onReset={table.resetFilters}
            hasActiveFilters={table.hasActiveFilters}
            total={table.total}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt No</TableHead>
                <TableHead>Admission</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead>Payment Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No fee records found
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((fee) => (
                <TableRow key={fee._id}>
                  <TableCell>{fee.receiptNumber}</TableCell>
                  <TableCell>{fee.admission?.enrollmentNumber || '-'}</TableCell>
                  <TableCell>₹{fee.amount}</TableCell>
                  <TableCell className="capitalize">{fee.paymentMethod.replace('_', ' ')}</TableCell>
                  <TableCell>{new Date(fee.paymentDate).toLocaleDateString()}</TableCell>
                  <TableCell className="capitalize">{fee.status}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => handleViewPDF(fee._id)} title="View Receipt">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handlePrintPDF(fee._id)} title="Print Receipt">
                        <Printer className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(fee)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(fee._id)}>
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
              <DialogTitle>{editingFee ? 'Edit Payment' : 'Record Payment'}</DialogTitle>
              <DialogDescription>
                {editingFee ? 'Update payment details' : 'Record a new fee payment'}
              </DialogDescription>
            </div>
            <DialogClose onClick={() => setDialogOpen(false)} />
          </div>
        </DialogHeader>
        <DialogContent>
          <form id="fee-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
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
                    <option key={adm._id} value={adm._id}>{adm.enrollmentNumber} - {adm.student?.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentType">Payment Type</Label>
                  <select
                    id="paymentType"
                    name="paymentType"
                    value={formData.paymentType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="lump_sum">Lump Sum</option>
                    <option value="emi">EMI</option>
                    <option value="milestone">Milestone</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="amount">Amount *</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    value={formData.amount}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentDate">Payment Date</Label>
                  <Input
                    id="paymentDate"
                    name="paymentDate"
                    type="date"
                    value={formData.paymentDate}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </div>
              </div>
              <div>
                <Label htmlFor="transactionId">Transaction ID</Label>
                <Input
                  id="transactionId"
                  name="transactionId"
                  value={formData.transactionId}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={handleInputChange}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lateFee">Late Fee</Label>
                  <Input
                    id="lateFee"
                    name="lateFee"
                    type="number"
                    value={formData.lateFee}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="penalty">Penalty</Label>
                  <Input
                    id="penalty"
                    name="penalty"
                    type="number"
                    value={formData.penalty}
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
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                  <option value="waived">Waived</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="concession">Concession</Label>
                  <Input
                    id="concession"
                    name="concession"
                    type="number"
                    value={formData.concession}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="concessionReason">Concession Reason</Label>
                  <Input
                    id="concessionReason"
                    name="concessionReason"
                    value={formData.concessionReason}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          </form>
        </DialogContent>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" form="fee-form">{editingFee ? 'Update' : 'Record'}</Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
