import { useLocation, useNavigate } from 'react-router-dom'
import { Plus, Download } from 'lucide-react'
import { exportCSV } from '../api/jobs'
import toast from 'react-hot-toast'

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Your job search overview' },
  '/jobs': { title: 'Job Applications', subtitle: 'Track and manage all your applications' },
  '/jobs/new': { title: 'Add Application', subtitle: 'Log a new job application' },
}

export default function Topbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const isEdit = location.pathname.includes('/edit')
  const info = pageTitles[location.pathname] || {
    title: isEdit ? 'Edit Application' : 'JobTrackr',
    subtitle: ''
  }

  const handleExport = async () => {
    try {
      const { data } = await exportCSV()
      const url = URL.createObjectURL(new Blob([data]))
      const a = document.createElement('a')
      a.href = url; a.download = 'job_applications.csv'; a.click()
      toast.success('CSV exported!')
    } catch { toast.error('Export failed') }
  }

  return (
    <header className="topbar">
      <div>
        <div className="topbar-title">{info.title}</div>
        {info.subtitle && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{info.subtitle}</div>}
      </div>
      <div className="topbar-actions">
        {location.pathname === '/jobs' && (
          <button className="btn btn-secondary btn-sm" onClick={handleExport}>
            <Download size={15} /> Export CSV
          </button>
        )}
        {(location.pathname === '/jobs' || location.pathname === '/dashboard') && (
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/jobs/new')}>
            <Plus size={15} /> Add Job
          </button>
        )}
      </div>
    </header>
  )
}
