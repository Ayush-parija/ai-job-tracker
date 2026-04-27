import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getJob, createJob, updateJob } from '../api/jobs'
import toast from 'react-hot-toast'

const STATUSES = ['applied', 'interview', 'rejected', 'offer', 'accepted', 'withdrawn']
const EMPTY = { company_name: '', role: '', job_description: '', status: 'applied', date_applied: new Date().toISOString().split('T')[0], notes: '', follow_up_date: '', salary_range: '', job_url: '', location: '', is_remote: false }

export default function AddEditJob() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)

  useEffect(() => {
    if (isEdit) {
      getJob(id).then(r => { setForm({ ...EMPTY, ...r.data }); }).finally(() => setFetching(false))
    }
  }, [id])

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...form, follow_up_date: form.follow_up_date || null }
      if (isEdit) { await updateJob(id, payload); toast.success('Application updated!') }
      else { await createJob(payload); toast.success('Application added!') }
      navigate('/jobs')
    } catch (err) {
      const msg = err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Save failed'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  if (fetching) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" style={{ width: 40, height: 40 }} /></div>

  return (
    <div style={{ maxWidth: 780, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Application' : 'Add New Application'}</h1>
          <p className="page-subtitle">{isEdit ? 'Update the details below' : 'Fill in the job details to track it'}</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Company Name *</label>
            <input id="job-company" className="form-input" placeholder="Google" value={form.company_name} onChange={set('company_name')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Role / Position *</label>
            <input id="job-role" className="form-input" placeholder="Software Engineer" value={form.role} onChange={set('role')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select id="job-status" className="form-input" value={form.status} onChange={set('status')}>
              {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date Applied *</label>
            <input id="job-date" type="date" className="form-input" value={form.date_applied} onChange={set('date_applied')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input className="form-input" placeholder="San Francisco, CA" value={form.location} onChange={set('location')} />
          </div>
          <div className="form-group">
            <label className="form-label">Salary Range</label>
            <input className="form-input" placeholder="$120k – $150k" value={form.salary_range} onChange={set('salary_range')} />
          </div>
          <div className="form-group">
            <label className="form-label">Job Posting URL</label>
            <input type="url" className="form-input" placeholder="https://..." value={form.job_url} onChange={set('job_url')} />
          </div>
          <div className="form-group">
            <label className="form-label">Follow-up Date</label>
            <input type="date" className="form-input" value={form.follow_up_date || ''} onChange={set('follow_up_date')} />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 16 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', width: 'fit-content' }}>
            <input type="checkbox" checked={form.is_remote} onChange={set('is_remote')} style={{ width: 16, height: 16, accentColor: 'var(--accent)' }} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>Remote Position</span>
          </label>
        </div>

        <div className="form-group" style={{ marginTop: 16 }}>
          <label className="form-label">Job Description</label>
          <textarea id="job-description" className="form-input" rows={6} placeholder="Paste the job description here…" value={form.job_description} onChange={set('job_description')} />
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-input" rows={4} placeholder="Interview notes, contacts, next steps…" value={form.notes} onChange={set('notes')} />
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button id="job-submit" type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <><span className="spinner" />Saving…</> : isEdit ? '💾 Update Application' : '+ Add Application'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
