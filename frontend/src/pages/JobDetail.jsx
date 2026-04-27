import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Edit, Trash2, ExternalLink, Calendar, MapPin, DollarSign, Sparkles, Upload, Bell } from 'lucide-react'
import { getJob, deleteJob } from '../api/jobs'
import { getCoverLetters, createCoverLetter, generateCoverLetter, getResumes, uploadResume, analyzeResume } from '../api/documents'
import { getReminders, createReminder } from '../api/reminders'
import StatusBadge from '../components/StatusBadge'
import { format } from 'date-fns'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [coverLetters, setCoverLetters] = useState([])
  const [resumes, setResumes] = useState([])
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [editedCL, setEditedCL] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [reminderForm, setReminderForm] = useState({ reminder_type: 'follow_up', reminder_date: '', title: '', notes: '' })

  useEffect(() => {
    Promise.all([
      getJob(id),
      getCoverLetters({ job_application: id }),
      getResumes(),
      getReminders(),
    ]).then(([j, cl, r, rm]) => {
      setJob(j.data)
      setCoverLetters(cl.data.results || cl.data || [])
      setResumes(r.data.results || r.data || [])
      setReminders((rm.data.results || rm.data || []).filter(x => x.job_application === Number(id)))
    }).finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this job application?')) return
    await deleteJob(id)
    toast.success('Application deleted')
    navigate('/jobs')
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const primaryResume = resumes.find(r => r.is_primary) || resumes[0]
      const { data } = await generateCoverLetter({
        job_application_id: id,
        resume_id: primaryResume?.id,
      })
      setEditedCL(data.cover_letter)
      setActiveTab('coverletter')
      toast.success('Cover letter generated!')
    } catch (e) {
      toast.error(e.response?.data?.error || 'Generation failed')
    } finally { setGenerating(false) }
  }

  const handleSaveCL = async () => {
    try {
      const { data } = await createCoverLetter({ job_application: id, content: editedCL, is_ai_generated: true })
      setCoverLetters(p => [data, ...p])
      toast.success('Cover letter saved!')
    } catch { toast.error('Save failed') }
  }

  const handleAnalyze = async () => {
    const primaryResume = resumes.find(r => r.is_primary) || resumes[0]
    if (!primaryResume) { toast.error('Upload a resume first'); return }
    setAnalyzing(true)
    try {
      const { data } = await analyzeResume({ job_application_id: id, resume_id: primaryResume.id })
      setAiResult(data)
      setActiveTab('nlp')
    } catch (e) {
      toast.error(e.response?.data?.error || 'Analysis failed')
    } finally { setAnalyzing(false) }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxSize: 10 * 1024 * 1024,
    onDrop: async ([file]) => {
      const fd = new FormData(); fd.append('file', file)
      try {
        const { data } = await uploadResume(fd)
        setResumes(p => [data, ...p])
        toast.success('Resume uploaded!')
      } catch { toast.error('Upload failed') }
    }
  })

  const handleAddReminder = async (e) => {
    e.preventDefault()
    try {
      const { data } = await createReminder({ ...reminderForm, job_application: id })
      setReminders(p => [...p, data])
      setReminderForm({ reminder_type: 'follow_up', reminder_date: '', title: '', notes: '' })
      toast.success('Reminder set!')
    } catch { toast.error('Failed to set reminder') }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" style={{ width: 40, height: 40 }} /></div>
  if (!job) return <div className="empty-state"><h3>Job not found</h3></div>

  const tabs = ['overview', 'coverletter', 'resume', 'nlp', 'reminders']

  return (
    <div>
      {/* Header */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
          <div className="job-card-logo" style={{ width: 64, height: 64, fontSize: 24, flexShrink: 0 }}>
            {job.company_name?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
              <h1 style={{ fontSize: 22, fontWeight: 800 }}>{job.role}</h1>
              <StatusBadge status={job.status} />
            </div>
            <div style={{ fontSize: 15, color: 'var(--text-secondary)', marginBottom: 12 }}>{job.company_name}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13, color: 'var(--text-muted)' }}>
              {job.date_applied && <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Calendar size={14} /> Applied {format(new Date(job.date_applied), 'MMM d, yyyy')}</span>}
              {job.location && <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><MapPin size={14} /> {job.location}{job.is_remote ? ' (Remote)' : ''}</span>}
              {job.salary_range && <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><DollarSign size={14} /> {job.salary_range}</span>}
              {job.job_url && <a href={job.job_url} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accent)' }}><ExternalLink size={14} /> View Posting</a>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/jobs/${id}/edit`)}><Edit size={14} /> Edit</button>
            <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={14} /></button>
          </div>
        </div>

        {/* AI Quick Actions */}
        <div style={{ display: 'flex', gap: 10, marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-primary btn-sm" onClick={handleGenerate} disabled={generating}>
            <Sparkles size={14} /> {generating ? 'Generating…' : 'AI Cover Letter'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleAnalyze} disabled={analyzing}>
            {analyzing ? 'Analyzing…' : '🔍 Analyze Resume'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--bg-card)', padding: 4, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{ flex: 1, padding: '8px 10px', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
              background: activeTab === t ? 'var(--accent)' : 'transparent',
              color: activeTab === t ? '#fff' : 'var(--text-secondary)' }}>
            {t.charAt(0).toUpperCase() + t.slice(1).replace('nlp', 'NLP')}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Job Details</h2>
          {job.job_description && (
            <div style={{ marginBottom: 20 }}>
              <div className="form-label" style={{ marginBottom: 8 }}>Job Description</div>
              <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: 16, fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', maxHeight: 300, overflowY: 'auto' }}>{job.job_description}</div>
            </div>
          )}
          {job.notes && (
            <div>
              <div className="form-label" style={{ marginBottom: 8 }}>Notes</div>
              <div style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{job.notes}</div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Cover Letter */}
      {activeTab === 'coverletter' && (
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Cover Letters</h2>
          {editedCL && (
            <div className="ai-panel" style={{ marginTop: 0, marginBottom: 20 }}>
              <div className="ai-panel-header"><Sparkles size={18} color="var(--accent)" /><span style={{ fontWeight: 700 }}>AI Generated Draft</span><span className="ai-badge">AI</span></div>
              <textarea className="form-input" rows={14} value={editedCL} onChange={e => setEditedCL(e.target.value)} style={{ marginBottom: 12, fontFamily: 'var(--font)', lineHeight: 1.7 }} />
              <button className="btn btn-primary" onClick={handleSaveCL}>Save Cover Letter</button>
            </div>
          )}
          {coverLetters.map(cl => (
            <div key={cl.id} className="card" style={{ background: 'var(--bg-secondary)', marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                <span>{cl.is_ai_generated && <span className="ai-badge" style={{ marginRight: 6 }}>AI</span>}{format(new Date(cl.created_at), 'MMM d, yyyy')}</span>
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{cl.content}</div>
            </div>
          ))}
          {!editedCL && coverLetters.length === 0 && (
            <div className="empty-state"><Sparkles size={40} /><h3>No cover letters yet</h3><p>Click "AI Cover Letter" to generate one</p></div>
          )}
        </div>
      )}

      {/* Tab: Resume */}
      {activeTab === 'resume' && (
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Your Resumes</h2>
          <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`} style={{ marginBottom: 20 }}>
            <input {...getInputProps()} />
            <Upload size={32} />
            <p style={{ fontWeight: 600, marginBottom: 4 }}>{isDragActive ? 'Drop file here' : 'Upload Resume'}</p>
            <p style={{ fontSize: 13 }}>Drag & drop PDF or DOCX here, or click to browse</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {resumes.map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 22 }}>📄</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{r.original_filename}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{(r.file_size / 1024).toFixed(1)} KB · {format(new Date(r.uploaded_at), 'MMM d, yyyy')}</div>
                </div>
                {r.is_primary && <span className="badge badge-offer">Primary</span>}
              </div>
            ))}
            {resumes.length === 0 && <div className="empty-state"><p>No resumes uploaded</p></div>}
          </div>
        </div>
      )}

      {/* Tab: NLP Analysis */}
      {activeTab === 'nlp' && (
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Resume ↔ Job Match Analysis</h2>
          {!aiResult ? (
            <div className="empty-state">
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
              <h3>No analysis yet</h3>
              <p>Click "Analyze Resume" to compare your resume keywords with the job description</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={handleAnalyze} disabled={analyzing}>
                {analyzing ? 'Analyzing…' : '🔍 Run Analysis'}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ textAlign: 'center', marginBottom: 28 }}>
                <div style={{ fontSize: 52, fontWeight: 800, color: aiResult.match_score > 60 ? 'var(--success)' : aiResult.match_score > 35 ? 'var(--warning)' : 'var(--danger)' }}>
                  {aiResult.match_score}%
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 15 }}>Keyword Match Score</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>{aiResult.total_matched} of {aiResult.total_job_keywords} keywords matched</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div>
                  <div className="form-label" style={{ marginBottom: 10, color: 'var(--success)' }}>✓ Matched Keywords</div>
                  <div className="chip-list">{aiResult.matched_keywords.map(k => <span key={k} className="chip chip-matched">{k}</span>)}</div>
                </div>
                <div>
                  <div className="form-label" style={{ marginBottom: 10, color: 'var(--danger)' }}>✗ Missing Keywords</div>
                  <div className="chip-list">{aiResult.missing_keywords.map(k => <span key={k} className="chip chip-missing">{k}</span>)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Reminders */}
      {activeTab === 'reminders' && (
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Reminders</h2>
          <form onSubmit={handleAddReminder} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24, padding: '20px', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border)' }}>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-input" value={reminderForm.reminder_type} onChange={e => setReminderForm(p => ({ ...p, reminder_type: e.target.value }))}>
                <option value="follow_up">Follow Up</option>
                <option value="interview">Interview</option>
                <option value="deadline">Deadline</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date & Time</label>
              <input type="datetime-local" className="form-input" value={reminderForm.reminder_date} onChange={e => setReminderForm(p => ({ ...p, reminder_date: e.target.value }))} required />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Title</label>
              <input className="form-input" placeholder="e.g. Send follow-up email" value={reminderForm.title} onChange={e => setReminderForm(p => ({ ...p, title: e.target.value }))} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ gridColumn: '1 / -1' }}><Bell size={14} /> Set Reminder</button>
          </form>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {reminders.map(r => (
              <div key={r.id} style={{ display: 'flex', gap: 14, padding: '14px 16px', background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)', alignItems: 'center' }}>
                <div style={{ fontSize: 20 }}>{r.reminder_type === 'interview' ? '🎤' : r.reminder_type === 'deadline' ? '⏰' : '📧'}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{r.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{r.reminder_type} · {r.reminder_date ? format(new Date(r.reminder_date), 'MMM d, yyyy HH:mm') : ''}</div>
                </div>
                {r.email_sent && <span className="badge badge-offer">Sent</span>}
              </div>
            ))}
            {reminders.length === 0 && <div className="empty-state"><Bell size={36} /><p>No reminders set</p></div>}
          </div>
        </div>
      )}
    </div>
  )
}
