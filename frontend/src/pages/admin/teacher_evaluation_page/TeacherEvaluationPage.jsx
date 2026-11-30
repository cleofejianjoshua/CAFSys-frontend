import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import evaluationService from '../../../services/evaluationService'
import './TeacherEvaluationPage.css'

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20]

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  })
}

const TeacherEvaluationPage = () => {
  const [teachers, setTeachers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    const loadTeachers = async () => {
      try {
        setLoading(true)
        setErrorMsg(null)
        const data = await evaluationService.getTeachers({ limit: 100 })
        setTeachers(data.teachers || [])
      } catch (error) {
        setTeachers([])
        setErrorMsg(error.message || 'Unable to load evaluation results.')
      } finally {
        setLoading(false)
      }
    }

    loadTeachers()
  }, [])

  const filteredTeachers = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase()
    if (!needle) return teachers

    return teachers.filter((teacher) => (
      `${teacher.id || ''} ${teacher.name || ''} ${teacher.department || ''}`
        .toLowerCase()
        .includes(needle)
    ))
  }, [teachers, searchTerm])

  const pageCount = Math.max(1, Math.ceil(filteredTeachers.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const visibleTeachers = filteredTeachers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  )

  useEffect(() => {
    setPage(1)
  }, [searchTerm, pageSize])

  const totalResponses = teachers.reduce(
    (total, teacher) => total + Number(teacher.response_count || teacher.responses || 0),
    0
  )
  const evaluatedCount = teachers.filter(
    (teacher) => teacher.already_evaluated || teacher.evaluated
  ).length
  const pendingCount = teachers.length - evaluatedCount
  const completion = teachers.length
    ? Math.round((evaluatedCount / teachers.length) * 100)
    : 0

  const startNumber = filteredTeachers.length
    ? (safePage - 1) * pageSize + 1
    : 0
  const endNumber = Math.min(safePage * pageSize, filteredTeachers.length)

  return (
    <section className="evaluation-results-page" aria-labelledby="admin-teacher-evaluation-title">
      <div className="evaluation-results-container">
        <header className="evaluation-results-header">
          <h1 id="admin-teacher-evaluation-title">Evaluation Results</h1>
          <p>View teacher evaluation responses and overall performance.</p>
        </header>

        {errorMsg && <p className="evaluation-results-error" role="alert">{errorMsg}</p>}

        <div className="evaluation-stats" aria-label="Evaluation summary">
          <div className="evaluation-stat">
            <span>Total Responses</span>
            <strong>{totalResponses}</strong>
          </div>
          <div className="evaluation-stat">
            <span>Overall Completion</span>
            <strong>{completion}%</strong>
          </div>
          <div className="evaluation-stat">
            <span>Pending Evaluations</span>
            <strong>{pendingCount}</strong>
          </div>
          <div className="evaluation-stat">
            <span>Teachers Evaluated</span>
            <strong>{evaluatedCount}</strong>
          </div>
        </div>

        <label className="evaluation-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search Teacher"
            aria-label="Search teacher"
          />
        </label>

        <div className="evaluation-table-card">
          <div className="evaluation-table-scroll">
            <table className="evaluation-table">
              <thead>
                <tr>
                  <th scope="col">TEACHER ID</th>
                  <th scope="col">TEACHER NAME</th>
                  <th scope="col">RESPONSES</th>
                  <th scope="col">DATE SUBMITTED</th>
                  <th scope="col">LATEST SUBMISSION</th>
                  <th scope="col">AVG. RATING</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="evaluation-table-empty" colSpan="6">Loading evaluation results...</td>
                  </tr>
                ) : visibleTeachers.length ? (
                  visibleTeachers.map((teacher, index) => {
                    const id = teacher.id ?? `${safePage}-${index}`
                    const responses = teacher.response_count ?? teacher.responses ?? '—'
                    const average = teacher.average_rating ?? teacher.averageRating

                    return (
                      <tr key={id}>
                        <td>{teacher.employee_id || teacher.id || '—'}</td>
                        <td className="evaluation-teacher-name">
                          {teacher.name || '—'}
                        </td>
                        <td>{responses}</td>
                        <td>{formatDate(teacher.first_submitted_at || teacher.date_submitted)}</td>
                        <td>{formatDate(teacher.updated_at || teacher.latest_submission || teacher.date_submitted)}</td>
                        <td className="evaluation-rating">
                          {average == null ? '—' : `★ ${Number(average).toFixed(1)}`}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td className="evaluation-table-empty" colSpan="6">
                      No evaluation results returned by the backend.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="evaluation-pagination">
            <label className="evaluation-page-size">
              <span>Rows per page</span>
              <select
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
              >
                {PAGE_SIZE_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <div className="evaluation-page-controls">
              <span>{startNumber}-{endNumber} of {filteredTeachers.length}</span>
              <button type="button" onClick={() => setPage(1)} disabled={safePage <= 1}>First</button>
              <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage <= 1}>Previous</button>
              <span>Page {safePage} of {pageCount}</span>
              <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={safePage >= pageCount}>Next</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TeacherEvaluationPage