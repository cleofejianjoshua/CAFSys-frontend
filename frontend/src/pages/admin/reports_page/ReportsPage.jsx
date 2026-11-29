import { useEffect, useMemo, useState } from 'react'
import './ReportsPage.css'
import adminService from '../../../services/adminService'

const PAGE_SIZE_OPTIONS = [5, 10, 20]

const formatDate = (date) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))

const escapeCsvValue = (value) => `"${String(value).replaceAll('"', '""')}"`

const SortableHeader = ({ column, label, sort, onSort }) => (
  <th
    scope="col"
    aria-sort={
      sort.column !== column
        ? 'none'
        : sort.direction === 'asc'
          ? 'ascending'
          : 'descending'
    }
  >
    <button type="button" onClick={() => onSort(column)}>
      {label}
      {sort.column === column && (
        <span aria-hidden="true">{sort.direction === 'asc' ? ' ↑' : ' ↓'}</span>
      )}
    </button>
  </th>
)

const ReportsPage = () => {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [submittedDate, setSubmittedDate] = useState('')
  const [sort, setSort] = useState({ column: 'submittedAt', direction: 'desc' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0])
  const [reports, setReports] = useState([])
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    adminService.listReports({ limit: 100 }).then((data) => {
      setReports((data.reports || []).map((report) => ({
        id: String(report.id),
        title: report.title,
        category: report.category,
        status: report.status,
        submittedAt: report.created_at?.slice(0, 10),
        matchingReports: [],
        matchingConcerns: [],
        matched_reports: report.matched_reports,
        total_votes: report.total_votes,
      })))
    }).catch((error) => setErrorMsg(error.message || 'Unable to load reports.'))
  }, [])

  const categories = useMemo(
    () => [...new Set(reports.map((report) => report.category))].sort(),
    [reports]
  )
  const statuses = useMemo(
    () => [...new Set(reports.map((report) => report.status))].sort(),
    [reports]
  )

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase()

    return reports.filter((report) => {
      const searchableContent = [
        report.id,
        report.title,
        report.category,
        report.status,
        ...report.matchingReports,
        ...report.matchingConcerns,
      ]
        .join(' ')
        .toLowerCase()

      return (
        (!query || searchableContent.includes(query)) &&
        (!category || report.category === category) &&
        (!status || report.status === status) &&
        (!submittedDate || report.submittedAt === submittedDate)
      )
    })
  }, [category, reports, search, status, submittedDate])

  const sortedReports = useMemo(() => {
    const direction = sort.direction === 'asc' ? 1 : -1

    return [...filteredReports].sort((a, b) => {
      let comparison
      if (sort.column === 'matches') {
        comparison =
          a.matchingReports.length +
          a.matchingConcerns.length -
          (b.matchingReports.length + b.matchingConcerns.length)
      } else {
        comparison = String(a[sort.column]).localeCompare(String(b[sort.column]), undefined, {
          numeric: true,
          sensitivity: 'base',
        })
      }

      return comparison * direction
    })
  }, [filteredReports, sort])

  const pageCount = Math.max(1, Math.ceil(sortedReports.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageReports = sortedReports.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )
  const firstResult = sortedReports.length ? (currentPage - 1) * pageSize + 1 : 0
  const lastResult = Math.min(currentPage * pageSize, sortedReports.length)

  const updateFilter = (setter) => (event) => {
    setter(event.target.value)
    setPage(1)
  }

  const changeSort = (column) => {
    setSort((current) => ({
      column,
      direction:
        current.column === column && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const exportCsv = async () => {
    try {
      const blob = await adminService.exportReportsCsv({
        search: search || undefined,
        category: category || undefined,
        status: status || undefined,
        dateFrom: submittedDate || undefined,
        dateTo: submittedDate || undefined,
      })
      const fileUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
      link.href = fileUrl
      link.download = `reports-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 0)
    } catch (error) {
      setErrorMsg(error.message || 'Unable to export reports.')
    }
  }

  return (
    <section className="reports-page" aria-labelledby="admin-reports-title">
      <header className="reports-page-header">
        <div>
          <h1 id="admin-reports-title">Reports Database</h1>
          {errorMsg
            ? <p role="alert">{errorMsg}</p>
            : <p>Concerns and matched report totals from the CAFSys backend.</p>}
        </div>
        <button
          className="reports-export-button"
          type="button"
          onClick={exportCsv}
          disabled={sortedReports.length === 0}
        >
          Export CSV
        </button>
      </header>

      <div className="reports-filters" aria-label="Filter reports">
        <label className="reports-search">
          <span>Search reports</span>
          <input
            type="search"
            value={search}
            onChange={updateFilter(setSearch)}
            placeholder="Search reports and matching concerns..."
          />
        </label>
        <label>
          <span>Category</span>
          <select value={category} onChange={updateFilter(setCategory)}>
            <option value="">All categories</option>
            {categories.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Status</span>
          <select value={status} onChange={updateFilter(setStatus)}>
            <option value="">All statuses</option>
            {statuses.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Date submitted</span>
          <input
            type="date"
            value={submittedDate}
            onChange={updateFilter(setSubmittedDate)}
          />
        </label>
      </div>

      <div className="reports-table-card">
        <div className="reports-table-heading">
          <h2>Recent Reports</h2>
          <span>{sortedReports.length} {sortedReports.length === 1 ? 'report' : 'reports'}</span>
        </div>
        <div className="reports-table-scroll">
          <table className="reports-table">
            <thead>
              <tr>
                <SortableHeader column="id" label="Report ID" sort={sort} onSort={changeSort} />
                <SortableHeader column="title" label="Title" sort={sort} onSort={changeSort} />
                <SortableHeader
                  column="category"
                  label="Category"
                  sort={sort}
                  onSort={changeSort}
                />
                <SortableHeader column="status" label="Status" sort={sort} onSort={changeSort} />
                <SortableHeader
                  column="submittedAt"
                  label="Date Submitted"
                  sort={sort}
                  onSort={changeSort}
                />
                <SortableHeader
                  column="matches"
                  label="Matching Reports / Concerns"
                  sort={sort}
                  onSort={changeSort}
                />
              </tr>
            </thead>
            <tbody>
              {pageReports.map((report) => (
                <tr key={report.id}>
                  <td className="reports-id">{report.id}</td>
                  <td className="reports-title">{report.title}</td>
                  <td>{report.category}</td>
                  <td>
                    <span className={`reports-status reports-status-${report.status.toLowerCase()}`}>
                      {report.status}
                    </span>
                  </td>
                  <td>{formatDate(report.submittedAt)}</td>
                  <td className="reports-matches">
                    <span>{report.matchingReports.length} {report.matchingReports.length === 1 ? 'Report' : 'Reports'}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{report.matchingConcerns.length} {report.matchingConcerns.length === 1 ? 'Concern' : 'Concerns'}</span>
                  </td>
                </tr>
              ))}
              {pageReports.length === 0 && (
                <tr>
                  <td className="reports-empty" colSpan="6">
                    No reports match your search and filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="reports-pagination">
          <div className="reports-page-size">
            <label htmlFor="reports-page-size">Rows per page</label>
            <select
              id="reports-page-size"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(1)
              }}
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <span>{firstResult}-{lastResult} of {sortedReports.length}</span>
          </div>
          <div className="reports-page-controls" aria-label="Pagination">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              Previous
            </button>
            <span>Page {currentPage} of {pageCount}</span>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              disabled={currentPage === pageCount}
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        </footer>
      </div>
    </section>
  )
}

export default ReportsPage
