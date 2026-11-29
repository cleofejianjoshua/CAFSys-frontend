import { useEffect, useState, useMemo } from 'react'
import {
  Search,
  Lock,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react'
import evaluationService from '../../../services/evaluationService'
import '../student_concerns_page/StudentConcernsPage.css'
import './StudentTeacherEvaluationPage.css'

export const StudentTeacherEvaluationPage = () => {
  // Directory state
  const [teachers, setTeachers] = useState([])
  const [criteria, setCriteria] = useState([])
  const [teacherDepartments, setTeacherDepartments] = useState(['All'])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')

  // Evaluation form state
  const [activeTeacher, setActiveTeacher] = useState(null)
  const [step, setStep] = useState(1) // 1 | 2 | 'success'
  const [ratings, setRatings] = useState({})
  const [comments, setComments] = useState('')
  const [errorMsg, setErrorMsg] = useState(null)
  const evaluationCriteriaStep1 = criteria.slice(0, Math.ceil(criteria.length / 2))
  const evaluationCriteriaStep2 = criteria.slice(Math.ceil(criteria.length / 2))

  useEffect(() => {
    const loadEvaluationData = async () => {
      try {
        setLoading(true)
        const [teacherResponse, criteriaResponse] = await Promise.all([
          evaluationService.getTeachers({ limit: 100 }),
          evaluationService.getCriteria(),
        ])
        setTeachers((teacherResponse.teachers || []).map((teacher) => ({
          id: String(teacher.id),
          name: teacher.name,
          department: teacher.department,
          currentEvaluations: 0,
          status: teacher.already_evaluated ? 'Completed' : 'Pending',
        })))
        setTeacherDepartments(['All', ...(teacherResponse.departments || [])])
        setCriteria((criteriaResponse.criteria || []).map((criterion) => ({
          id: String(criterion.id),
          label: criterion.label,
        })))
      } catch (error) {
        setErrorMsg(error.message || 'Unable to load evaluation data.')
      } finally {
        setLoading(false)
      }
    }
    loadEvaluationData()
  }, [])

  // Filtered teachers list
  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      const matchesSearch =
        searchTerm.trim() === '' ||
        teacher.name.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesDept =
        selectedDept === 'All' || teacher.department === selectedDept

      return matchesSearch && matchesDept
    })
  }, [teachers, searchTerm, selectedDept])

  // Start evaluating a teacher
  const handleStartEvaluation = (teacher) => {
    setActiveTeacher(teacher)
    setStep(1)
    setRatings({})
    setComments('')
    setErrorMsg(null)
  }

  // Handle rating selection
  const handleRatingChange = (criterionId, score) => {
    setRatings((prev) => ({ ...prev, [criterionId]: score }))
    if (errorMsg) setErrorMsg(null)
  }

  // Step 1 -> Step 2 validation
  const handleNextStep = () => {
    const unrated = evaluationCriteriaStep1.find((c) => !ratings[c.id])
    if (unrated) {
      setErrorMsg('Please select a rating for all criteria before proceeding.')
      return
    }
    setErrorMsg(null)
    setStep(2)
  }

  // Step 2 Submission
  const handleSubmitEvaluation = async (e) => {
    e.preventDefault()
    const unrated = evaluationCriteriaStep2.find((c) => !ratings[c.id])
    if (unrated) {
      setErrorMsg('Please select a rating for all criteria before submitting.')
      return
    }
    try {
      await evaluationService.submit({
        teacherId: Number(activeTeacher.id),
        ratings: criteria.map((criterion) => ({
          criterionId: Number(criterion.id),
          rating: ratings[criterion.id],
        })),
        comment: comments.trim() || undefined,
      })
      setTeachers((prev) =>
        prev.map((teacher) =>
          teacher.id === activeTeacher.id
            ? { ...teacher, status: 'Completed' }
            : teacher
        )
      )
      setStep('success')
    } catch (error) {
      setErrorMsg(error.message || 'Unable to submit evaluation.')
    }
  }

  // Clear current step ratings
  const handleClearRatings = () => {
    if (step === 1) {
      setRatings((prev) => {
        const next = { ...prev }
        evaluationCriteriaStep1.forEach((c) => delete next[c.id])
        return next
      })
    } else if (step === 2) {
      setRatings((prev) => {
        const next = { ...prev }
        evaluationCriteriaStep2.forEach((c) => delete next[c.id])
        return next
      })
      setComments('')
    }
    setErrorMsg(null)
  }

  return (
    <div className="concerns-page-wrapper">
      <div className="concerns-page-container">
        {/* ================= MODE 1: TEACHER DIRECTORY ================= */}
        {!activeTeacher ? (
          <>
            {/* Top Header */}
            <header className="concerns-top-header">
              <div className="concerns-title-area">
                <h1 className="concerns-main-title">
                  Anonymous Teacher Evaluation
                </h1>
                <p className="concerns-subtitle">
                  Evaluate your instructors anonymously. Your ratings help improve teaching quality.
                </p>
              </div>

              {/* Search Bar */}
              <div className="concerns-header-actions">
                <div className="concerns-search-wrapper">
                  <Search size={18} className="concerns-search-icon" />
                  <input
                    type="text"
                    className="concerns-search-input"
                    placeholder="Search instructors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Search instructors"
                  />
                </div>
              </div>
            </header>

            {/* Department Filter Pills */}
            <section
              className="concerns-controls-row"
              aria-label="Department Filter"
            >
              <div
                className="concerns-category-pills"
                role="tablist"
                aria-label="Department options"
              >
                {teacherDepartments.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    className={`category-pill ${
                      selectedDept === dept ? 'active' : ''
                    }`}
                    onClick={() => setSelectedDept(dept)}
                    aria-pressed={selectedDept === dept}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </section>

            {/* Teacher Cards Grid */}
            <main className="concerns-grid">
              {filteredTeachers.length === 0 ? (
                <div className="concerns-empty-state">
                  <h3>No instructors found</h3>
                  <p>
                    Try searching with another keyword or resetting the department
                    filter.
                  </p>
                  <button
                    type="button"
                    className="category-pill active"
                    onClick={() => {
                      setSearchTerm('')
                      setSelectedDept('All')
                    }}
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                filteredTeachers.map((teacher) => (
                  <article key={teacher.id} className="concern-card">
                    <h2
                      style={{
                        fontSize: '1.25rem',
                        fontWeight: 700,
                        color: '#2b3e83',
                        margin: '0 0 0.35rem 0',
                      }}
                    >
                      {teacher.name}
                    </h2>
                    <p
                      style={{
                        fontSize: '0.82rem',
                        color: '#64748b',
                        margin: '0 0 1.25rem 0',
                      }}
                    >
                      Current Evaluations: {teacher.currentEvaluations} students
                    </p>

                    {/* Evaluation Status Row */}
                    <div className="teacher-eval-status-row">
                      <span className="teacher-eval-label">Evaluation</span>
                      <span
                        className={`teacher-status-pill ${teacher.status.toLowerCase()}`}
                      >
                        {teacher.status}
                      </span>
                    </div>

                    {/* Action Button */}
                    <button
                      type="button"
                      className={`btn ${
                        teacher.status === 'Completed'
                          ? 'btn-outline'
                          : 'btn-primary'
                      }`}
                      style={{ width: '100%', marginTop: '0.2rem' }}
                      onClick={() => handleStartEvaluation(teacher)}
                    >
                      {teacher.status === 'Completed'
                        ? 'Evaluated (Edit)'
                        : 'Evaluate Anonymously'}
                    </button>
                  </article>
                ))
              )}
            </main>
          </>
        ) : (
          /* ================= MODE 2: EVALUATION FORM ================= */
          <div style={{ padding: '1rem 0 2rem' }}>
            {/* Back Button to Directory */}
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setActiveTeacher(null)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                marginBottom: '1.25rem',
                fontSize: '0.88rem',
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Teacher Directory</span>
            </button>

            {/* Centered Evaluation Card */}
            <div className="eval-form-card">
              {step === 'success' ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2rem 1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.85rem',
                  }}
                >
                  <CheckCircle2 size={54} color="#16a34a" />
                  <h2 style={{ fontSize: '1.6rem', color: '#1e293b', margin: 0 }}>
                    Evaluation Submitted!
                  </h2>
                  <p
                    style={{
                      fontSize: '0.92rem',
                      color: '#475569',
                      maxWidth: '460px',
                      lineHeight: 1.5,
                      margin: 0,
                    }}
                  >
                    Thank you! Your evaluation for{' '}
                    <strong>{activeTeacher.name}</strong> has been securely
                    recorded. Your submission is 100% anonymous and confidential.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: '1rem', padding: '0.65rem 1.75rem' }}
                    onClick={() => setActiveTeacher(null)}
                  >
                    Return to Teachers Directory
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitEvaluation}>
                  {/* Evaluation Header */}
                  <h1 className="eval-form-title">Teacher Evaluation</h1>
                  <h2 className="eval-teacher-name">{activeTeacher.name}</h2>

                  <div className="eval-confidential-notice">
                    <Lock size={14} />
                    <span>
                      Your evaluation is confidential. Results are only
                      accessible to authorized administrators.
                    </span>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '1rem',
                        color: '#2b3e83',
                      }}
                    >
                      Evaluation Criteria {step === 1 ? '(Part 1 of 2)' : '(Part 2 of 2)'}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
                      Select a rating from 1 (Poor) to 5 (Excellent) for each criterion.
                    </div>
                  </div>

                  {/* Error Banner */}
                  {errorMsg && (
                    <div
                      style={{
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#b91c1c',
                        borderRadius: '8px',
                        padding: '0.65rem 0.9rem',
                        fontSize: '0.85rem',
                        marginBottom: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <AlertCircle size={16} />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Step 1 Criteria */}
                  {step === 1 && (
                    <div className="eval-criteria-list">
                      {evaluationCriteriaStep1.map((criterion) => (
                        <div key={criterion.id} className="eval-criterion-group">
                          <label className="eval-criterion-label">
                            {criterion.label}
                          </label>
                          <div className="eval-rating-row">
                            {[1, 2, 3, 4, 5].map((score) => (
                              <button
                                key={score}
                                type="button"
                                className={`eval-rating-btn ${
                                  ratings[criterion.id] === score ? 'selected' : ''
                                }`}
                                onClick={() =>
                                  handleRatingChange(criterion.id, score)
                                }
                                aria-label={`${criterion.label}: Rating ${score}`}
                              >
                                <span className="eval-radio-ring" />
                                <span className="eval-rating-num">{score}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Step 2 Criteria */}
                  {step === 2 && (
                    <>
                      <div className="eval-criteria-list">
                        {evaluationCriteriaStep2.map((criterion) => (
                          <div
                            key={criterion.id}
                            className="eval-criterion-group"
                          >
                            <label className="eval-criterion-label">
                              {criterion.label}
                            </label>
                            <div className="eval-rating-row">
                              {[1, 2, 3, 4, 5].map((score) => (
                                <button
                                  key={score}
                                  type="button"
                                  className={`eval-rating-btn ${
                                    ratings[criterion.id] === score
                                      ? 'selected'
                                      : ''
                                  }`}
                                  onClick={() =>
                                    handleRatingChange(criterion.id, score)
                                  }
                                  aria-label={`${criterion.label}: Rating ${score}`}
                                >
                                  <span className="eval-radio-ring" />
                                  <span className="eval-rating-num">{score}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Optional Comment Field */}
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.4rem',
                          marginTop: '1.25rem',
                        }}
                      >
                        <label
                          htmlFor="eval-comments"
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            color: '#2b3e83',
                          }}
                        >
                          Comments / Suggestions{' '}
                          <span style={{ fontWeight: 400, color: '#64748b' }}>
                            (Optional)
                          </span>
                        </label>
                        <textarea
                          id="eval-comments"
                          rows={3}
                          placeholder="Share any constructive feedback or commendations..."
                          value={comments}
                          onChange={(e) => setComments(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '0.65rem 0.9rem',
                            border: '1.5px solid #8fa2d4',
                            borderRadius: '8px',
                            fontSize: '0.9rem',
                            fontFamily: 'inherit',
                            resize: 'vertical',
                          }}
                        />
                      </div>
                    </>
                  )}

                  {/* Actions Footer */}
                  <div className="eval-form-actions">
                    {step === 2 && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => {
                          setStep(1)
                          setErrorMsg(null)
                        }}
                      >
                        Back
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={handleClearRatings}
                    >
                      Clear
                    </button>

                    {step === 1 ? (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleNextStep}
                      >
                        Next
                      </button>
                    ) : (
                      <button type="submit" className="btn btn-primary">
                        Submit Evaluation
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default StudentTeacherEvaluationPage
