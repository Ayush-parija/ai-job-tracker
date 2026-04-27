import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, Briefcase } from 'lucide-react'
import { getJobs } from '../api/jobs'
import StatusBadge from '../components/StatusBadge'
import { format } from 'date-fns'

const STATUSES = ['', 'applied', 'interview', 'rejected', 'offer', 'accepted', 'withdrawn']

export default function JobList() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [debounced, setDebounced] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 350)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    setLoading(true)
    const params = { page, ...(debounced && { search: debounced }), ...(status && { status }) }
    getJobs(params)
      .then(r => { setJobs(r.data.results || []); setCount(r.data.count || 0) })
      .finally(() => setLoading(false))
  }, [debounced, status, page])

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Applications</h1>
          <p className="page-subtitle">{count} total application{count !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} />
          <input id="job-search" className="form-input" placeholder="Search company, role, notes…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Filter size={15} color="var(--text-muted)" />
          <select id="status-filter" className="form-input" style={{ width: 160 }} value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
            {STATUSES.map(s => <option key={s} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Statuses'}</option>)}
          </select>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" style={{ width: 36, height: 36 }} /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={52} />
          <h3>No applications found</h3>
          <p style={{ fontSize: 14 }}>Try adjusting your search or add a new application</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/jobs/new')}>+ Add Application</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {jobs.map(job => (
            <div key={job.id} className="job-card" onClick={() => navigate(`/jobs/${job.id}`)}>
              <div className="job-card-logo">{job.company_name?.[0]?.toUpperCase()}</div>
              <div className="job-card-info">
                <div className="job-card-role">{job.role}</div>
                <div className="job-card-company">
                  {job.company_name}
                  {job.location && ` · ${job.location}`}
                  {job.is_remote && <span className="badge badge-applied" style={{ fontSize: 11, padding: '2px 7px' }}>Remote</span>}
                </div>
              </div>
              <div className="job-card-meta">
                <StatusBadge status={job.status} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 60 }}>
                  {job.date_applied ? format(new Date(job.date_applied), 'MMM d, yyyy') : '—'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {count > 20 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ padding: '7px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>Page {page}</span>
          <button className="btn btn-secondary btn-sm" disabled={jobs.length < 20} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  )
}
