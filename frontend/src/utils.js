export function getSeverityClass(score) {
  if (score >= 70) return 'severity-high';
  if (score >= 40) return 'severity-medium';
  return 'severity-low';
}

export function getSeverityLabel(score) {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}

export function getStatusBadgeClass(status) {
  const map = {
    'Pending': 'badge-pending',
    'Auto-Verified': 'badge-auto-verified',
    'In Progress': 'badge-in-progress',
    'Resolved': 'badge-resolved',
  };
  return map[status] || 'badge-pending';
}

export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function formatDate(str) {
  return new Date(str).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export function getImageUrl(filename) {
  if (!filename) return null;
  return `${API_BASE.replace('/api', '')}/uploads/${filename}`;
}
