import { useMemo, useState } from 'react'

export interface FilterDef {
  key: string
  label: string
  options: { value: string; label: string }[]
  // path into the item to read the filter value, e.g. 'status' or 'course.name'
  getValue?: (item: any) => string
}

export function useTableState<T>(
  items: T[],
  options: {
    pageSize?: number
    searchKeys?: (keyof T | string)[]
    filters?: FilterDef[]
    searchFn?: (item: T, query: string) => boolean
  } = {}
) {
  const { pageSize = 10, searchKeys = [], filters = [], searchFn } = options
  const [search, setSearch] = useState('')
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})
  const [page, setPage] = useState(1)

  const getNested = (obj: any, path: string): string => {
    return path.split('.').reduce((acc, key) => acc?.[key], obj) ?? ''
  }

  const filtered = useMemo(() => {
    let result = items

    const q = search.trim().toLowerCase()
    if (q) {
      result = result.filter((item) => {
        if (searchFn) return searchFn(item, q)
        return searchKeys.some((key) =>
          String(getNested(item, String(key)) ?? '').toLowerCase().includes(q)
        )
      })
    }

    for (const filter of filters) {
      const value = filterValues[filter.key]
      if (!value) continue
      result = result.filter((item) => {
        const itemValue = filter.getValue
          ? filter.getValue(item)
          : String(getNested(item, filter.key) ?? '')
        return String(itemValue) === value
      })
    }

    return result
  }, [items, search, filterValues, searchKeys, filters, searchFn])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  )

  const setFilter = (key: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setFilterValues({})
    setPage(1)
  }

  const hasActiveFilters =
    search.trim() !== '' || Object.values(filterValues).some((v) => v !== '')

  return {
    search,
    setSearch: (v: string) => { setSearch(v); setPage(1) },
    filterValues,
    setFilter,
    resetFilters,
    hasActiveFilters,
    page: safePage,
    setPage,
    totalPages,
    total: filtered.length,
    paginated,
    pageSize,
  }
}
