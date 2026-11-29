import { useEffect, useState } from 'react'
import adminService from '../../../services/adminService'
import './ReportsPage.css'

const ReportsPage = () => {
  const [filters, setFilters] = useState({ search: '', category: '', status: '', dateFrom: '', dateTo: '', sortBy: '', sortOrder: '', page: 1, limit: 10 })
  const [data, setData] = useState({ reports: [] })
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    const load = async () => {
      try { setLoading(true); setErrorMsg(null); setData(await adminService.listReports(filters)) }
      catch (error) { setErrorMsg(error.message || 'Unable to load reports.') }
      finally { setLoading(false) }
    }
    load()
  }, [filters])

  const update = (name) => (event) => setFilters((current) => ({ ...current, [name]: event.target.value, page: 1 }))
  const exportCsv = async () => {
    try {
      const blob = await adminService.exportReportsCsv(filters)
      const url = URL.createObjectURL(blob); const link = document.createElement('a')
      link.href = url; link.download = 'reports.csv'; link.click(); URL.revokeObjectURL(url)
    } catch (error) { setErrorMsg(error.message || 'Unable to export reports.') }
  }
  const reports = data.reports || []
  const columns = reports.length ? Object.keys(reports[0]) : []

  return <section className="reports-page" aria-labelledby="admin-reports-title"><header className="reports-page-header"><div><h1 id="admin-reports-title">Reports</h1><p>Report fields are displayed exactly as returned by the backend.</p></div><button type="button" onClick={exportCsv} disabled={loading}>Export CSV</button></header>
    {errorMsg && <p role="alert">{errorMsg}</p>}
    <div className="reports-filters"><input type="search" placeholder="Search" value={filters.search} onChange={update('search')} /><input type="text" placeholder="Category" value={filters.category} onChange={update('category')} /><input type="text" placeholder="Status" value={filters.status} onChange={update('status')} /><input type="date" value={filters.dateFrom} onChange={update('dateFrom')} /><input type="date" value={filters.dateTo} onChange={update('dateTo')} /><input type="text" placeholder="Sort by" value={filters.sortBy} onChange={update('sortBy')} /><select value={filters.sortOrder} onChange={update('sortOrder')}><option value="">Sort order</option><option value="asc">Ascending</option><option value="desc">Descending</option></select></div>
    {loading ? <p>Loading reports...</p> : <div className="reports-table-scroll"><table className="reports-table"><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{reports.map((report, index) => <tr key={report.id ?? index}>{columns.map((column) => <td key={column}>{String(report[column] ?? '')}</td>)}</tr>)}{reports.length === 0 && <tr><td colSpan={Math.max(columns.length, 1)}>No reports returned by the backend.</td></tr>}</tbody></table></div>}
    <div><button type="button" onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))} disabled={filters.page <= 1}>Previous</button><span> Page {filters.page} </span><button type="button" onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))} disabled={reports.length < filters.limit}>Next</button></div>
  </section>
}

export default ReportsPage
