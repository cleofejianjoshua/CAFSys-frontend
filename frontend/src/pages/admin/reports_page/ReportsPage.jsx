import { useEffect, useState } from 'react'
import adminService from '../../../services/adminService'
import './ReportsPage.css'

const EMPTY_FORM = { category: '', title: '', description: '' }

const ReportsPage = () => {
  const [filters, setFilters] = useState({ search: '', category: '', status: '', dateFrom: '', dateTo: '', sortBy: '', sortOrder: '', page: 1, limit: 10 })
  const [data, setData] = useState({ reports: [] })
  const [selectedReportIds, setSelectedReportIds] = useState([])
  const [concerns, setConcerns] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [showConcernForm, setShowConcernForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  const loadReports = async () => {
    try {
      setLoading(true)
      setErrorMsg(null)
      setData(await adminService.listReports(filters))
    } catch (error) {
      setErrorMsg(error.message || 'Unable to load reports.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadReports() }, [filters])

  const update = (name) => (event) => setFilters((current) => ({ ...current, [name]: event.target.value, page: 1 }))

  const exportCsv = async () => {
    try {
      const blob = await adminService.exportReportsCsv(filters)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'reports.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) { setErrorMsg(error.message || 'Unable to export reports.') }
  }

  const toggleReport = (id) => {
    setSelectedReportIds((current) => current.includes(id)
      ? current.filter((selectedId) => selectedId !== id)
      : [...current, id])
  }

  const createConcern = async (event) => {
    event.preventDefault()
    if (selectedReportIds.length === 0) return

    const payload = { reportIds: selectedReportIds }
    Object.entries(form).forEach(([key, value]) => {
      if (value.trim()) payload[key] = value.trim()
    })

    try {
      setCreating(true)
      setErrorMsg(null)
      await adminService.createConcern(payload)
      // Promotion removes these reports from the unpromoted report list.
      const [refreshedReports, refreshedConcerns] = await Promise.all([
        adminService.listReports(filters),
        adminService.listConcerns(),
      ])
      setData(refreshedReports)
      setConcerns(refreshedConcerns.concerns || [])
      window.dispatchEvent(new Event('admin-concerns-updated'))
      setSelectedReportIds([])
      setForm(EMPTY_FORM)
      setShowConcernForm(false)
    } catch (error) {
      setErrorMsg(error.message || 'Unable to create concern.')
    } finally {
      setCreating(false)
    }
  }

  const reports = data.reports || []
  const columns = reports.length ? Object.keys(reports[0]) : []

  return <section className="reports-page" aria-labelledby="admin-reports-title">
    <header className="reports-page-header">
      <div><h1 id="admin-reports-title">Reports</h1><p className="reports-page-subtitle">Select reports to promote them into a public concern.</p></div>
      <div className="reports-page-controls">
        <button type="button" onClick={exportCsv} disabled={loading}>Export CSV</button>
        <button type="button" onClick={() => setShowConcernForm(true)} disabled={selectedReportIds.length === 0}>Create Concern</button>
      </div>
    </header>
    {errorMsg && <p role="alert">{errorMsg}</p>}

    {showConcernForm && <form className="reports-concern-form" onSubmit={createConcern}>
      <h2>Create Concern from {selectedReportIds.length} report{selectedReportIds.length === 1 ? '' : 's'}</h2>
      <p>Leave fields blank to copy category, title, and description from the first selected report.</p>
      <input aria-label="Concern category" placeholder="Category (optional)" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
      <input aria-label="Concern title" placeholder="Title (optional)" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
      <textarea aria-label="Concern description" placeholder="Description (optional)" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
      <button type="submit" disabled={creating}>{creating ? 'Creating...' : 'Create Concern'}</button>
      <button type="button" onClick={() => setShowConcernForm(false)} disabled={creating}>Cancel</button>
    </form>}

    <div className="reports-filters"><input type="search" placeholder="Search" value={filters.search} onChange={update('search')} /><input type="text" placeholder="Category" value={filters.category} onChange={update('category')} /><input type="text" placeholder="Status" value={filters.status} onChange={update('status')} /><input type="date" value={filters.dateFrom} onChange={update('dateFrom')} /><input type="date" value={filters.dateTo} onChange={update('dateTo')} /><input type="text" placeholder="Sort by" value={filters.sortBy} onChange={update('sortBy')} /><select value={filters.sortOrder} onChange={update('sortOrder')}><option value="">Sort order</option><option value="asc">Ascending</option><option value="desc">Descending</option></select></div>
    {loading ? <p>Loading reports...</p> : <div className="reports-table-scroll"><table className="reports-table"><thead><tr><th scope="col">Select</th>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{reports.map((report, index) => {
      const id = report.id ?? index
      return <tr key={id}><td><input type="checkbox" aria-label={`Select report ${id}`} checked={selectedReportIds.includes(id)} onChange={() => toggleReport(id)} /></td>{columns.map((column) => <td key={column}>{String(report[column] ?? '')}</td>)}</tr>
    })}{reports.length === 0 && <tr><td colSpan={Math.max(columns.length + 1, 1)}>No reports returned by the backend.</td></tr>}</tbody></table></div>}
    <div><button type="button" onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))} disabled={filters.page <= 1}>Previous</button><span> Page {filters.page} </span><button type="button" onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))} disabled={reports.length < filters.limit}>Next</button></div>
    <span className="sr-only">{concerns.length} concerns currently loaded after the last promotion.</span>
  </section>
}

export default ReportsPage
