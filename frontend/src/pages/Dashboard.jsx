import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Briefcase, TrendingUp, Award, Clock, ArrowUpRight } from 'lucide-react'
import { getStats, getJobs } from '../api/jobs'
import { useAuth } from '../contexts/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { format } from 'date-fns'

const COLORS = ['#6c63ff', '#f7971e', '#ff4757', '#43e97b', '#54a0ff', '#9898b0']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>
      <p style={{ color: 'var(--accent)', fontWeight: 700 }}>{payload[0].value} applications</p>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [recentJobs, setRecentJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getJobs({ page_size: 5, ordering: '-created_at' })])
      .then(([s, j]) => { setStats(s.data); setRecentJobs(j.data.results || []) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
    </div>
  )

  const pieData = stats ? Object.entries(stats.by_status).map(([name, value]) => ({ name, value })) : []

  const statCards = [
    { label: 'Total Applications', value: stats?.total_applications || 0, icon: Briefcase, color: '#6c63ff', bg: 'rgba(108,99,255,0.12)' },
    { label: 'This Month', value: stats?.applications_this_month || 0, icon: Clock, color: '#54a0ff', bg: 'rgba(84,160,255,0.12)' },
    { label: 'Interviews', value: stats?.by_status?.interview || 0, icon: TrendingUp, color: '#f7971e', bg: 'rgba(247,151,30,0.12)' },
    { label: 'Offers', value: (stats?.by_status?.offer || 0) + (stats?.by_status?.accepted || 0), icon: Award, color: '#43e97b', bg: 'rgba(67,233,123,0.12)' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.first_name || user?.username} 👋</h1>
          <p className="page-subtitle">Here's your job search overview for today</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {statCards.map((c) => (
          <div key={c.label} className="stat-card">
            <div className="stat-card-icon" style={{ background: c.bg }}>
              <c.icon size={22} color={c.color} />
            </div>
            <div className="stat-card-value" style={{ color: c.color }}>{c.value}</div>
            <div className="stat-card-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-title"><TrendingUp size={18} color="var(--accent)" /> Applications Over Time</div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={stats?.monthly_trend || []}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#6c63ff" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title"><Award size={18} color="var(--accent)" /> By Status</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n.charAt(0).toUpperCase() + n.slice(1)]} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }} />
              <Legend formatter={(v) => v.charAt(0).toUpperCase() + v.slice(1)} wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Applications</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/jobs')}>View All <ArrowUpRight size={14} /></button>
        </div>
        {recentJobs.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={48} />
            <h3>No applications yet</h3>
            <p style={{ fontSize: 14 }}>Add your first job application to get started</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/jobs/new')}>+ Add Application</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentJobs.map(job => (
              <div key={job.id} className="job-card" onClick={() => navigate(`/jobs/${job.id}`)}>
                <div className="job-card-logo">{job.company_name?.[0]?.toUpperCase()}</div>
                <div className="job-card-info">
                  <div className="job-card-role">{job.role}</div>
                  <div className="job-card-company">{job.company_name} {job.location && `· ${job.location}`}</div>
                </div>
                <div className="job-card-meta">
                  <StatusBadge status={job.status} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {job.date_applied ? format(new Date(job.date_applied), 'MMM d') : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
