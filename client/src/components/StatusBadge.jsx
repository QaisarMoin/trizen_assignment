const labels = { incomplete: 'In progress', pending: 'Under review', approved: 'Approved', rejected: 'Needs changes' };
export default function StatusBadge({ status = 'incomplete' }) {
  return <span className={`status-badge status-${status}`}><i />{labels[status] || status}</span>;
}
