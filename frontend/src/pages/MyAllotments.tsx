import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Package } from 'lucide-react'
import { TableToolbar } from '@/components/ui/table-toolbar'
import { Pagination } from '@/components/ui/pagination'
import { useTableState } from '@/hooks/useTableState'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending Return' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'not_required', label: 'Return Not Required' },
  { value: 'returned', label: 'Returned' },
]

function getStatus(txn: any): string {
  if (txn.actualReturnDate) return 'returned'
  if (!txn.returnExpected) return 'not_required'
  if (txn.returnDate && new Date(txn.returnDate) < new Date(new Date().toDateString())) {
    return 'overdue'
  }
  return 'pending'
}

export default function MyAllotments() {
  const [allotments, setAllotments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAllotments()
  }, [])

  const fetchAllotments = async () => {
    try {
      const response = await api.get('/stock/my-allotments')
      setAllotments(response.data.data || [])
    } catch (error) {
      console.error('Error fetching allotments:', error)
    } finally {
      setLoading(false)
    }
  }

  const table = useTableState(allotments, {
    pageSize: 10,
    filters: [
      {
        key: 'status',
        label: 'Status',
        options: STATUS_OPTIONS,
        getValue: (item: any) => getStatus(item),
      },
    ],
    searchFn: (item, q) =>
      [item.item?.name, item.item?.code, item.issuedFor, item.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
  })

  const pendingCount = allotments.filter((a) => ['pending', 'overdue'].includes(getStatus(a))).length

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Allotments</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Items issued to you by the institute — {pendingCount} item{pendingCount === 1 ? '' : 's'} pending return
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-indigo-600" />
            Issued Items
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            search={table.search}
            onSearchChange={table.setSearch}
            searchPlaceholder="Search by item name or purpose..."
            filters={[
              {
                key: 'status',
                label: 'Status',
                options: STATUS_OPTIONS,
                getValue: (item: any) => getStatus(item),
              },
            ]}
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
                <TableHead>Quantity</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Allotted On</TableHead>
                <TableHead>Return By</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issued By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No items have been allotted to you yet
                  </TableCell>
                </TableRow>
              ) : (
                table.paginated.map((txn) => {
                  const status = getStatus(txn)
                  return (
                    <TableRow key={txn._id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{txn.item?.name || '-'}</p>
                          <p className="text-xs text-gray-500">{txn.item?.code}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {txn.quantity} {txn.item?.unit || 'pcs'}
                      </TableCell>
                      <TableCell>{txn.issuedFor || '-'}</TableCell>
                      <TableCell>{new Date(txn.transactionDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {txn.returnExpected && txn.returnDate
                          ? new Date(txn.returnDate).toLocaleDateString()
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
    </div>
  )
}
