import { Search, RotateCcw } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import type { FilterDef } from '@/hooks/useTableState'

interface TableToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  filters?: FilterDef[]
  filterValues?: Record<string, string>
  onFilterChange?: (key: string, value: string) => void
  onReset?: () => void
  hasActiveFilters?: boolean
  total?: number
}

export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  filterValues = {},
  onFilterChange,
  onReset,
  hasActiveFilters,
  total,
}: TableToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
      <div className="flex flex-1 flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {filters.map((filter) => (
          <Select
            key={filter.key}
            value={filterValues[filter.key] || 'all'}
            onChange={(e) => onFilterChange?.(filter.key, e.target.value === 'all' ? '' : e.target.value)}
            className="w-full sm:w-[180px]"
          >
            <option value="all">All {filter.label}s</option>
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        ))}

        {hasActiveFilters && onReset && (
          <Button variant="ghost" size="sm" onClick={onReset} className="shrink-0">
            <RotateCcw className="h-4 w-4 mr-1" />
            Reset
          </Button>
        )}
      </div>

      {typeof total === 'number' && (
        <p className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
          {total} {total === 1 ? 'record' : 'records'} found
        </p>
      )}
    </div>
  )
}
