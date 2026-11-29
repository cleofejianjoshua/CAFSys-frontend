import { useEffect, useState } from 'react'
import adminService from '../../../services/adminService'
import { statusLabel } from '../../../utils/status'
import './ConcernsPage.css'

const ConcernsPage = () => {
  const [concerns, setConcerns] = useState([])
  const [selected, setSelected] = useState(null)
  const [responseText, setResponseText] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadConcerns = async () => {
    try {
      setLoading(true)
      setErrorMsg(null)
      const data = await adminService.listConcerns()
      setConcerns(data.concerns || [])
    } catch (error) {
      setErrorMsg(error.message || 'Unable to load concerns.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConcerns()
    const handleConcernsUpdated = () => loadConcerns()
    window.addEventListener('admin-concerns-updated', handleConcernsUpdated)
    return () => window.removeEventListener('admin-concerns-updated', handleConcernsUpdated)
  }, [])

  const openConcern = async (id) => {
    try {
      setErrorMsg(null)
      const data = await adminService.getConcern(id)
      const detail = data.concern || data
      setSelected(detail)
      setStatus(detail.status || '')
      setResponseText('')
    } catch (error) {
      setErrorMsg(error.message || 'Unable to load concern details.')
    }
  }

  const submitResponse = async (event) => {
    event.preventDefault()
    if (!selected || !responseText.trim()) return
    try {
      setSaving(true)
      setErrorMsg(null)
      const payload = { response: responseText.trim() }
      if (status && status !== selected.status) payload.status = status
      await adminService.respondToConcern(selected.id, payload)
      setResponseText('')
      await loadConcerns()
      await openConcern(selected.id)
    } catch (error) {
      setErrorMsg(error.message || 'Unable to save response.')
    } finally {
      setSaving(false)
    }
  }

  return <section className="container" aria-labelledby="admin-concerns-title">
    <h1 id="admin-concerns-title">Concerns</h1>
    {errorMsg && <p role="alert">{errorMsg}</p>}
    {loading ? <p>Loading concerns...</p> : <div>
      {concerns.length === 0 ? <p>No concerns returned by the backend.</p> : <ul>{concerns.map((concern) => <li key={concern.id}>
        <button type="button" onClick={() => openConcern(concern.id)}>{concern.title}</button> — {statusLabel(concern.status)}
      </li>)}</ul>}
    </div>}
    {selected && <article aria-labelledby="selected-concern-title">
      <h2 id="selected-concern-title">{selected.title}</h2>
      <p>{selected.description}</p>
      <p>Category: {selected.category}</p>
      <p>Status: {statusLabel(selected.status)}</p>
      {Array.isArray(selected.attachments) && selected.attachments.length > 0 && <><h3>Attachments</h3><ul>{selected.attachments.map((attachment, index) => <li key={attachment.id ?? index}>{attachment.original_name}</li>)}</ul></>}
      {Array.isArray(selected.responses) && selected.responses.length > 0 && <><h3>Responses</h3><ul>{selected.responses.map((item, index) => <li key={item.id ?? index}>{item.response_text}</li>)}</ul></>}
      <form onSubmit={submitResponse}>
        <label htmlFor="admin-response">Response</label>
        <textarea id="admin-response" value={responseText} onChange={(event) => setResponseText(event.target.value)} required />
        <label htmlFor="admin-status">Status</label>
        <select id="admin-status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value={selected.status}>{statusLabel(selected.status)}</option>
          {(selected.allowedStatuses || []).filter((option) => option !== selected.status).map((option) => <option key={option} value={option}>{statusLabel(option)}</option>)}
        </select>
        <button type="submit" disabled={saving || !responseText.trim()}>{saving ? 'Saving...' : 'Post response'}</button>
      </form>
    </article>}
  </section>
}

export default ConcernsPage
