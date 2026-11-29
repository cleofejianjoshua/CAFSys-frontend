import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react'
import concernService from '../../../services/concernService'
import './ConcernDetailPage.css'

const ConcernDetailPage = () => {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)
  const [voting, setVoting] = useState(false)

  const load = async () => {
    try { setLoading(true); setErrorMsg(null); setData(await concernService.get(id)) }
    catch (error) { setErrorMsg(error.message || 'Unable to load this concern.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [id])

  const handleVote = async (vote) => {
    try {
      setVoting(true)
      const current = data.concern.current_user_vote
      const result = current === vote ? await concernService.removeVote(id) : await concernService.vote(id, vote)
      setData((currentData) => ({ ...currentData, concern: { ...currentData.concern, ...result.vote } }))
    } catch (error) { setErrorMsg(error.message || 'Unable to update vote.') }
    finally { setVoting(false) }
  }

  if (loading) return <main className="concerns-page-container"><p>Loading concern...</p></main>
  if (errorMsg && !data) return <main className="concerns-page-container"><p role="alert">{errorMsg}</p></main>
  if (!data?.concern) return <main className="concerns-page-container"><p>Concern not found.</p></main>
  const { concern, attachments = [], responses = [] } = data
  const vote = concern.current_user_vote

  return <main className="concerns-page-container"><Link to="/student/concerns" className="concern-back-btn"><ArrowLeft size={16} /> Back to Concerns</Link><h1 className="concern-detail-title">{concern.title}</h1><p className="concern-detail-label">Concern Details</p>{errorMsg && <p role="alert">{errorMsg}</p>}
    <div className="concern-summary-box"><div className="vote-widget" aria-label="Vote on concern"><button type="button" disabled={voting} onClick={() => handleVote('upvote')} className={vote === 'upvote' ? 'active-up' : ''}><ChevronUp size={20} /></button><span className="vote-count">{concern.total_votes}</span><button type="button" disabled={voting} onClick={() => handleVote('downvote')} className={vote === 'downvote' ? 'active-down' : ''}><ChevronDown size={20} /></button></div><p className="concern-summary-text">{concern.description}</p></div>
    <p>Status: {concern.status}</p><p>Category: {concern.category}</p>
    {attachments.length > 0 && <section><h2>Attachments</h2><ul>{attachments.map((item) => <li key={item.id}>{item.original_name}</li>)}</ul></section>}
    <section><h2>Concern Updates</h2>{responses.length === 0 ? <p>No official responses have been posted.</p> : <ul>{responses.map((item) => <li key={item.id}><strong>{item.response_text}</strong> — {item.created_at}</li>)}</ul>}</section>
  </main>
}

export default ConcernDetailPage
