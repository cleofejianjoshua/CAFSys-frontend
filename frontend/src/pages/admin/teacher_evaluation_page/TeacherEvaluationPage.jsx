import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import adminService from '../../../services/adminService'
import './TeacherEvaluationPage.css'

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20]
const DEPARTMENT_OPTIONS = ['BSIT', 'BSCS', 'BSIS', 'BSDIA']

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
  const [criteriaAverages, setCriteriaAverages] = useState([])
  const [totalStudents, setTotalStudents] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCriterionId, setSelectedCriterionId] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [teacherName, setTeacherName] = useState('')
  const [teacherDepartment, setTeacherDepartment] = useState('')
  const [submittingTeacher, setSubmittingTeacher] = useState(false)

  const loadTeachers = async () => {
    try {
      setLoading(true)
      setErrorMsg(null)
      const data = await adminService.listEvaluations({ limit: 100 })
      setTeachers(data.teachers || data.evaluations || data.results || [])
      const averages = Array.isArray(data.criteria_averages) ? data.criteria_averages : []
      setCriteriaAverages(averages)
      setSelectedCriterionId(averages.length ? String(averages[0].criterion_id) : '')
      const uniqueStudents =
        data.total_students ??
        data.unique_students ??
        data.student_count ??
        data.summary?.total_students ??
        data.stats?.total_students ??
        null
      setTotalStudents(uniqueStudents != null ? Number(uniqueStudents) : null)
    } catch (error) {
      setTeachers([])
      setErrorMsg(error.message || 'Unable to load evaluation results.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTeachers()
  }, [])

  const closeAddModal = () => {
    if (submittingTeacher) return
    setShowAddForm(false)
    setErrorMsg(null)
  }

  useEffect(() => {
    if (!showAddForm) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeAddModal()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showAddForm, submittingTeacher])

  const handleAddTeacher = async (event) => {
    event.preventDefault()
    const name = teacherName.trim()
    const department = teacherDepartment.trim()

    if (!name || !department) {
      setErrorMsg('Name and department are required.')
      return
    }
    if (name.length > 200) {
      setErrorMsg('Teacher name must be 200 characters or fewer.')
      return
    }
    if (department.length > 100) {
      setErrorMsg('Department must be 100 characters or fewer.')
      return
    }

    try {
      setSubmittingTeacher(true)
      setErrorMsg(null)
      setSuccessMsg(null)
      const created = await adminService.createTeacher({ name, department })
      setTeachers((prev) => [
        ...prev,
        {
          id: created.id,
          teacher_id: created.public_id || created.id,
          teacher_name: created.name,
          name: created.name,
          department: created.department,
          is_active: created.is_active,
          responses: 0,
          date_submitted: null,
          latest_submission: null,
          avg_rating: null,
        },
      ])
      setTeacherName('')
      setTeacherDepartment('')
      setShowAddForm(false)
      setSuccessMsg(`Added ${created.name} (${created.department}) for evaluation.`)
    } catch (error) {
      setErrorMsg(error.message || 'Unable to add teacher.')
    } finally {
      setSubmittingTeacher(false)
    }
  }

  const filteredTeachers = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase()
    if (!needle) return teachers

    return teachers.filter((teacher) => (
      `${teacher.teacher_id || teacher.id || ''} ${teacher.teacher_name || teacher.name || ''} ${teacher.department || ''}`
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

  const getTeacherResponseCount = (teacher) =>
    Number(
      teacher.student_count ??
        teacher.unique_students ??
        teacher.evaluation_count ??
        teacher.responses ??
        teacher.response_count ??
        teacher.total_responses ??
        0
    )

  const totalResponses = teachers.reduce(
    (total, teacher) => total + getTeacherResponseCount(teacher),
    0
  )
  const evaluatedCount = teachers.filter(
    (teacher) =>
      teacher.already_evaluated ||
      teacher.evaluated ||
      getTeacherResponseCount(teacher) > 0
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
          <div>
            <h1 id="admin-teacher-evaluation-title">Evaluation Results</h1>
            <p>View teacher evaluation responses and overall performance.</p>
          </div>
          <button
            type="button"
            className="evaluation-add-btn"
            onClick={() => {
              setShowAddForm(true)
              setErrorMsg(null)
              setSuccessMsg(null)
            }}
          >
            <Plus size={14} aria-hidden="true" />
            Add Teacher
          </button>
        </header>

        {showAddForm && (
          <div
            className="evaluation-teacher-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-teacher-modal-title"
            aria-describedby="add-teacher-modal-help"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeAddModal()
            }}
          >
            <form className="evaluation-teacher-form" onSubmit={handleAddTeacher}>
              <header className="evaluation-teacher-modal-header">
                <div>
                  <h2 id="add-teacher-modal-title">Add Teacher for Evaluation</h2>
                  <p id="add-teacher-modal-help">
                    Create a new active teacher available for student evaluation.
                  </p>
                </div>
                <button
                  type="button"
                  className="evaluation-teacher-close"
                  onClick={closeAddModal}
                  disabled={submittingTeacher}
                  aria-label="Close dialog"
                >
                  <X size={20} />
                </button>
              </header>
              {errorMsg && <p className="evaluation-teacher-modal-error" role="alert">{errorMsg}</p>}
              <label>
                <span>Teacher Name</span>
                <input
                  type="text"
                  autoFocus
                  value={teacherName}
                  onChange={(event) => setTeacherName(event.target.value)}
                  placeholder="e.g. Dr. Jane Doe"
                  maxLength={200}
                  disabled={submittingTeacher}
                  required
                />
              </label>
              <label>
                <span>Department</span>
                <select
                  value={teacherDepartment}
                  onChange={(event) => setTeacherDepartment(event.target.value)}
                  disabled={submittingTeacher}
                  required
                >
                  <option value="" disabled>
                    Select department
                  </option>
                  {DEPARTMENT_OPTIONS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </label>
              <div className="evaluation-teacher-form-actions">
                <button
                  type="button"
                  className="evaluation-cancel-btn"
                  onClick={closeAddModal}
                  disabled={submittingTeacher}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="evaluation-add-btn"
                  disabled={submittingTeacher}
                >
                  {submittingTeacher ? 'Adding...' : 'Save Teacher'}
                </button>
              </div>
            </form>
          </div>
        )}

        {errorMsg && !showAddForm && <p className="evaluation-results-error" role="alert">{errorMsg}</p>}
        {successMsg && <p className="evaluation-results-success" role="status">{successMsg}</p>}

        <div className="evaluation-stats" aria-label="Evaluation summary">
          <div className="evaluation-stat">
            <span>Students Evaluated</span>
            <strong>{totalStudents ?? totalResponses}</strong>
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

        <div className="evaluation-toolbar">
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
          <label className="evaluation-criteria-average" htmlFor="evaluation-criteria-average">
            Average score by criteria
            <select
              id="evaluation-criteria-average"
              value={selectedCriterionId}
              onChange={(event) => setSelectedCriterionId(event.target.value)}
              disabled={!criteriaAverages.length}
            >
              {criteriaAverages.length ? (
                criteriaAverages.map((criterion) => {
                  const score = criterion.average_score == null
                    ? 'No ratings yet'
                    : `${Number(criterion.average_score).toFixed(2)} / 5`
                  return (
                    <option key={criterion.criterion_id} value={String(criterion.criterion_id)}>
                      {criterion.label} — {score}
                    </option>
                  )
                })
              ) : (
                <option value="">Criteria averages unavailable</option>
              )}
            </select>
          </label>
        </div>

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
                    const id = teacher.teacher_id || teacher.id || `${safePage}-${index}`
                    const responses = getTeacherResponseCount(teacher)
                    const average =
                      teacher.avg_rating ??
                      teacher.average_rating ??
                      teacher.averageRating

                    return (
                      <tr key={id}>
                        <td>{teacher.teacher_id || teacher.public_id || teacher.employee_id || teacher.id || '—'}</td>
                        <td className="evaluation-teacher-name">
                          {teacher.teacher_name || teacher.name || '—'}
                        </td>
                        <td>{responses}</td>
                        <td>
                          {formatDate(
                            teacher.first_submitted_at ||
                              teacher.date_submitted ||
                              teacher.firstSubmittedAt
                          )}
                        </td>
                        <td>
                          {formatDate(
                            teacher.latest_submission ||
                              teacher.latest_submitted_at ||
                              teacher.latestSubmission ||
                              teacher.updated_at ||
                              teacher.date_submitted
                          )}
                        </td>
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