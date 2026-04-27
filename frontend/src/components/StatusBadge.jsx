const STATUS_CONFIG = {
  applied:   { label: 'Applied',   cls: 'badge-applied',   dot: '#54a0ff' },
  interview: { label: 'Interview', cls: 'badge-interview', dot: '#f7971e' },
  rejected:  { label: 'Rejected',  cls: 'badge-rejected',  dot: '#ff4757' },
  offer:     { label: 'Offer',     cls: 'badge-offer',     dot: '#43e97b' },
  accepted:  { label: 'Accepted',  cls: 'badge-accepted',  dot: '#43e97b' },
  withdrawn: { label: 'Withdrawn', cls: 'badge-withdrawn', dot: '#9898b0' },
}

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.applied
  return (
    <span className={`badge ${cfg.cls}`}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot, display: 'inline-block' }} />
      {cfg.label}
    </span>
  )
}
