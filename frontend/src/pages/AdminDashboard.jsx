import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getStatusBadgeClass, getSeverityClass, getSeverityLabel, timeAgo, formatDate, getImageUrl } from '../utils';
import { Shield, AlertTriangle, Users, CheckCircle, Clock, Zap, LogOut, Brain, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import LiveMap from '../components/LiveMap';

const COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [view, setView] = useState('overview');
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [workforce, setWorkforce] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [newWorker, setNewWorker] = useState({ name: '', id_card_num: '', trade_type: 'Plumber', shift_start: '09:00', shift_end: '17:00', is_team_leader: false, phone: '' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [is, st, wf, al] = await Promise.all([
        api.get('/issues', { params: { status: statusFilter || undefined, limit: 50 } }),
        api.get('/issues/stats/summary'),
        api.get('/workforce'),
        api.get('/audit?limit=30')
      ]);
      setIssues(is.data.issues);
      setStats(st.data);
      setWorkforce(wf.data);
      setAuditLog(al.data);
    } catch (err) { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const updateStatus = async (id, status, assigned_leader_id) => {
    try {
      await api.patch(`/issues/${id}/status`, { status, assigned_leader_id });
      toast.success(`Status updated to: ${status}`);
      loadAll();
      setSelectedIssue(null);
    } catch { toast.error('Update failed'); }
  };

  const addWorker = async (e) => {
    e.preventDefault();
    try {
      await api.post('/workforce', newWorker);
      toast.success('Worker added successfully');
      setNewWorker({ name: '', id_card_num: '', trade_type: 'Plumber', shift_start: '09:00', shift_end: '17:00', is_team_leader: false, phone: '' });
      loadAll();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to add worker'); }
  };

  const STATUSES = ['Pending', 'Auto-Verified', 'In Progress', 'Resolved'];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ padding: '0 0 1rem', borderBottom: '1px solid var(--glass-border)', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--danger), #dc2626)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 700 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user?.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>🛡️ {user?.role?.toUpperCase()}</p>
            </div>
          </div>
        </div>

        <div className="sidebar-section">Control Panel</div>
        {[
          { id: 'overview', icon: '📊', label: 'Overview' },
          { id: 'livemap',  icon: '🗺️', label: 'Live Map' },
          { id: 'issues',  icon: '📋', label: 'Issue Queue' },
          { id: 'workforce', icon: '👷', label: 'Workforce' },
          { id: 'audit', icon: '📜', label: 'Audit Log' },
        ].map(item => (
          <button key={item.id} className={`sidebar-item ${view === item.id ? 'active' : ''}`} onClick={() => setView(item.id)}>
            <span>{item.icon}</span> {item.label}
            {item.id === 'issues' && stats?.pending > 0 && (
              <span style={{ marginLeft: 'auto', background: 'var(--danger)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '0.1rem 0.4rem', borderRadius: '999px' }}>{stats.pending}</span>
            )}
            {item.id === 'livemap' && (
              <span style={{ marginLeft: 'auto', width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
            )}
          </button>
        ))}

        <div style={{ marginTop: 'auto' }}>
          <button className="sidebar-item" onClick={() => { logout(); }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Top Bar */}
      <div style={{ position: 'fixed', top: 0, left: 240, right: 0, height: '70px', background: 'rgba(8,12,20,0.9)', borderBottom: '1px solid var(--glass-border)', backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', padding: '0 2rem', justifyContent: 'space-between', zIndex: 99 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, background: 'linear-gradient(135deg, #3b82f6, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>CivicLens Admin</span>
        <div className="flex items-center gap-2">
          {stats?.critical > 0 && <span className="badge badge-critical">🔴 {stats.critical} Critical</span>}
          <span className="badge badge-auto-verified"><Shield size={12} /> {user?.role}</span>
        </div>
      </div>

      <div className="dashboard-main" style={{ marginTop: '2rem' }}>

        {/* OVERVIEW */}
        {view === 'overview' && (
          <div className="animate-in">
            <h2 className="section-title">City Dashboard</h2>

            {/* Stats grid */}
            <div className="grid-4 mb-3">
              {[
                { icon: '📋', label: 'Total Issues', value: stats?.total || 0, color: 'var(--primary)', bg: 'rgba(59,130,246,0.15)' },
                { icon: '⏳', label: 'Pending Review', value: stats?.pending || 0, color: 'var(--warning)', bg: 'rgba(245,158,11,0.15)' },
                { icon: '🔧', label: 'In Progress', value: stats?.inProgress || 0, color: 'var(--accent)', bg: 'rgba(6,182,212,0.15)' },
                { icon: '✅', label: 'Resolved', value: stats?.resolved || 0, color: 'var(--success)', bg: 'rgba(16,185,129,0.15)' },
                { icon: '🔴', label: 'Critical', value: stats?.critical || 0, color: 'var(--danger)', bg: 'rgba(239,68,68,0.15)' },
                { icon: '🔗', label: 'Super Issues', value: stats?.superIssues || 0, color: 'var(--purple)', bg: 'rgba(139,92,246,0.15)' },
                { icon: '⚡', label: 'Escalated', value: stats?.escalated || 0, color: '#f97316', bg: 'rgba(249,115,22,0.15)' },
                { icon: '👷', label: 'Workers', value: workforce.length, color: 'var(--accent)', bg: 'rgba(6,182,212,0.15)' },
              ].map((s, i) => (
                <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
                  <div>
                    <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts */}
            {stats?.byCategory && (
              <div className="grid-2 mb-3">
                <div className="card">
                  <h3 style={{ marginBottom: '1rem' }}>Issues by Category</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={stats.byCategory}>
                      <XAxis dataKey="category" tick={{ fill: 'rgba(240,244,255,0.5)', fontSize: 10 }} />
                      <YAxis tick={{ fill: 'rgba(240,244,255,0.5)', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                      <Bar dataKey="count" radius={[4,4,0,0]}>
                        {stats.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <h3 style={{ marginBottom: '1rem' }}>Status Distribution</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={[
                        { name: 'Pending', value: stats.pending },
                        { name: 'In Progress', value: stats.inProgress },
                        { name: 'Resolved', value: stats.resolved },
                      ]} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''} labelLine={false}>
                        {[0,1,2].map(i => <Cell key={i} fill={[COLORS[4], COLORS[1], COLORS[2]][i]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--glass-border)', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Escalation Matrix */}
            <div className="card">
              <h3 style={{ marginBottom: '1.5rem' }}>SLA Escalation Matrix</h3>
              <div className="escalation-timeline">
                {[
                  { level: 1, label: 'Team Leader', sublabel: 'SLA: 48hrs', escalated: issues.filter(i => i.escalation_level >= 1).length },
                  { level: 2, label: 'Zone Admin', sublabel: 'If L1 fails', escalated: issues.filter(i => i.escalation_level >= 2).length },
                  { level: 3, label: 'City Head', sublabel: 'If L2 fails', escalated: issues.filter(i => i.escalation_level >= 3).length },
                ].map((s, i) => (
                  <div key={i} className="escalation-step">
                    <div className={`escalation-dot ${s.escalated > 0 && s.level > 1 ? 'active' : s.level === 1 ? 'done' : 'pending'}`}>{s.level}</div>
                    <p className="escalation-label">{s.label}</p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.sublabel}</p>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: s.escalated > 0 && s.level > 1 ? 'var(--danger)' : 'var(--success)' }}>{s.escalated} issues</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LIVE MAP */}
        {view === 'livemap' && (
          <div className="animate-in">
            <h2 className="section-title">Live Issue Map</h2>
            <p className="text-secondary mb-3" style={{ marginTop: '-1rem', fontSize: '0.9rem' }}>
              Real-time geographic view of all reported civic issues. Blue cyan dots = Municipal water dept. feed.
            </p>
            <LiveMap />
          </div>
        )}

        {/* ISSUE QUEUE */}
        {view === 'issues' && (
          <div className="animate-in">
            <div className="flex items-center justify-between mb-3">
              <h2 className="section-title" style={{ margin: 0 }}>Issue Queue</h2>
              <div className="flex gap-1">
                <select className="form-input form-select" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="">All Statuses</option>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '14px' }} />)}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {issues.map(issue => (
                  <div key={issue.id} className="card" style={{ cursor: 'pointer', display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem 1.25rem' }} onClick={() => setSelectedIssue(issue)}>
                    {issue.image_path && <img src={getImageUrl(issue.image_path)} style={{ width: '72px', height: '72px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} alt="" onError={e => e.target.style.display='none'} />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="flex items-center gap-1 mb-1">
                        <span className={`badge ${getStatusBadgeClass(issue.status)}`}>{issue.status}</span>
                        {issue.is_super_issue ? <span className="badge badge-super">🔗 Super ({issue.upvote_count})</span> : null}
                        {issue.escalation_level > 1 && <span className="badge badge-critical">🔺 L{issue.escalation_level}</span>}
                      </div>
                      <p className="font-semibold" style={{ fontSize: '0.95rem' }}>{issue.title}</p>
                      <p className="text-secondary text-xs">{issue.category} · 📍 {issue.address || `${issue.lat?.toFixed(4)}, ${issue.lng?.toFixed(4)}`} · {timeAgo(issue.created_at)}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: '1.4rem', fontWeight: 800, color: issue.ml_severity_score >= 70 ? 'var(--danger)' : issue.ml_severity_score >= 40 ? 'var(--warning)' : 'var(--success)' }}>{issue.ml_severity_score}</p>
                      <p className="text-xs text-muted">severity</p>
                      <div className="severity-bar mt-1" style={{ width: '80px' }}>
                        <div className={`severity-fill ${getSeverityClass(issue.ml_severity_score)}`} style={{ width: `${issue.ml_severity_score}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
                {issues.length === 0 && (
                  <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ fontSize: '3rem' }}>✅</p>
                    <h3 className="mt-2">No issues</h3>
                    <p className="text-secondary mt-1">All clear for the selected filter.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* WORKFORCE */}
        {view === 'workforce' && (
          <div className="animate-in">
            <h2 className="section-title">Workforce Management</h2>
            <div className="grid-2">
              {/* Add worker form */}
              <div className="card">
                <h3 style={{ marginBottom: '1.25rem' }}>Add Worker</h3>
                <form id="add-worker-form" onSubmit={addWorker} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Name</label>
                    <input id="worker-name" className="form-input" placeholder="Ramesh Kumar" value={newWorker.name} onChange={e => setNewWorker({...newWorker, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">ID Card #</label>
                    <input id="worker-id" className="form-input" placeholder="WRK-2026-001" value={newWorker.id_card_num} onChange={e => setNewWorker({...newWorker, id_card_num: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Trade</label>
                    <select id="worker-trade" className="form-input form-select" value={newWorker.trade_type} onChange={e => setNewWorker({...newWorker, trade_type: e.target.value})}>
                      {['Plumber', 'Electrician', 'Road', 'Sanitation', 'General'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Shift Start</label>
                      <input type="time" className="form-input" value={newWorker.shift_start} onChange={e => setNewWorker({...newWorker, shift_start: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Shift End</label>
                      <input type="time" className="form-input" value={newWorker.shift_end} onChange={e => setNewWorker({...newWorker, shift_end: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone (Team Leaders)</label>
                    <input id="worker-phone" className="form-input" placeholder="555-0100" value={newWorker.phone} onChange={e => setNewWorker({...newWorker, phone: e.target.value})} />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <input type="checkbox" checked={newWorker.is_team_leader} onChange={e => setNewWorker({...newWorker, is_team_leader: e.target.checked})} />
                    Designate as Team Leader
                  </label>
                  <button id="submit-worker" type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>Add Worker</button>
                </form>
              </div>

              {/* Worker list */}
              <div>
                <h3 style={{ marginBottom: '1rem' }}>Team Roster ({workforce.length})</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '500px', overflowY: 'auto' }}>
                  {workforce.map(w => (
                    <div key={w.id} className="card" style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: w.is_team_leader ? 'linear-gradient(135deg, var(--warning), #d97706)' : 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                        {w.is_team_leader ? '⭐' : '👷'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p className="font-semibold text-sm">{w.name}</p>
                        <p className="text-xs text-muted">{w.id_card_num} · {w.trade_type} · {w.shift_start}–{w.shift_end}</p>
                        {w.phone && <p className="text-xs" style={{ color: 'var(--success)' }}>📞 {w.phone}</p>}
                      </div>
                      <span className={`badge ${w.available ? 'badge-resolved' : 'badge-pending'}`}>{w.available ? 'Available' : 'Busy'}</span>
                    </div>
                  ))}
                  {workforce.length === 0 && <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No workers added yet.</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AUDIT LOG */}
        {view === 'audit' && (
          <div className="animate-in">
            <h2 className="section-title">Audit Trail</h2>
            <div className="card" style={{ padding: '0' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      {['Time', 'Action', 'Actor', 'Issue', 'Notes'].map(h => (
                        <th key={h} style={{ padding: '0.75rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {auditLog.map(log => (
                      <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '0.75rem 1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(log.created_at)}</td>
                        <td style={{ padding: '0.75rem 1.25rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '4px',
                            background: log.action.includes('ESCALAT') ? 'rgba(239,68,68,0.15)' : log.action.includes('RESOLVED') ? 'rgba(16,185,129,0.15)' : 'rgba(59,130,246,0.15)',
                            color: log.action.includes('ESCALAT') ? 'var(--danger)' : log.action.includes('RESOLVED') ? 'var(--success)' : 'var(--primary)' }}>
                            {log.action}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem 1.25rem', fontSize: '0.85rem' }}>{log.actor_name}</td>
                        <td style={{ padding: '0.75rem 1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{log.issue_id?.slice(0, 8)}</td>
                        <td style={{ padding: '0.75rem 1.25rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{log.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {auditLog.length === 0 && <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No audit events yet.</p>}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Issue Detail Modal */}
      {selectedIssue && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setSelectedIssue(null)}>
          <div className="card-elevated animate-fade" style={{ maxWidth: '620px', width: '100%', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h3>{selectedIssue.title}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIssue(null)}>✕</button>
            </div>

            {selectedIssue.image_path && <img src={getImageUrl(selectedIssue.image_path)} style={{ width: '100%', borderRadius: '10px', marginBottom: '1rem' }} alt="" onError={e => e.target.style.display='none'} />}

            <div className="flex gap-1 flex-wrap mb-2">
              <span className={`badge ${getStatusBadgeClass(selectedIssue.status)}`}>{selectedIssue.status}</span>
              {selectedIssue.is_super_issue && <span className="badge badge-super">🔗 Super Issue · {selectedIssue.upvote_count} reporters</span>}
              {selectedIssue.escalation_level > 1 && <span className="badge badge-critical">🔺 Escalated L{selectedIssue.escalation_level}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              <div className="card" style={{ padding: '0.75rem' }}>
                <p className="text-xs text-muted" style={{ textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>Category</p>
                <p className="font-semibold">{selectedIssue.category}</p>
              </div>
              <div className="card" style={{ padding: '0.75rem' }}>
                <p className="text-xs text-muted" style={{ textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>AI Severity</p>
                <p className="font-semibold" style={{ color: selectedIssue.ml_severity_score >= 70 ? 'var(--danger)' : 'var(--warning)' }}>{selectedIssue.ml_severity_score}/100 · {getSeverityLabel(selectedIssue.ml_severity_score)}</p>
              </div>
              <div className="card" style={{ padding: '0.75rem' }}>
                <p className="text-xs text-muted" style={{ textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>Reporter</p>
                <p className="font-semibold">{selectedIssue.reporter_name}</p>
                <p className="text-xs text-muted">{selectedIssue.reporter_trust} trust pts</p>
              </div>
              <div className="card" style={{ padding: '0.75rem' }}>
                <p className="text-xs text-muted" style={{ textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>Location</p>
                <p className="font-semibold text-sm">{selectedIssue.address || `${selectedIssue.lat?.toFixed(5)}, ${selectedIssue.lng?.toFixed(5)}`}</p>
              </div>
            </div>

            {selectedIssue.ml_notes && (
              <div style={{ padding: '0.75rem', background: 'rgba(59,130,246,0.08)', borderRadius: '10px', border: '1px solid rgba(59,130,246,0.2)', marginBottom: '1rem' }}>
                <p style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>🤖 AI: "{selectedIssue.ml_notes}"</p>
              </div>
            )}

            <div className="divider" />
            <h4 style={{ marginBottom: '1rem' }}>Update Status</h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
              {STATUSES.map(s => (
                <button key={s} id={`status-${s.replace(/\s/g, '-').toLowerCase()}`} className={`btn ${selectedIssue.status === s ? 'btn-primary' : 'btn-ghost'} btn-sm`} style={{ justifyContent: 'center' }} onClick={() => updateStatus(selectedIssue.id, s)}>
                  {s}
                </button>
              ))}
            </div>

            {/* Assign Team Leader */}
            <div>
              <h4 style={{ marginBottom: '0.75rem' }}>Assign Team Leader</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
                {workforce.filter(w => w.is_team_leader).map(leader => (
                  <button key={leader.id} className={`card ${selectedIssue.assigned_leader_id === leader.id ? 'border-primary' : ''}`}
                    style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', border: selectedIssue.assigned_leader_id === leader.id ? '1px solid var(--primary)' : undefined }}
                    onClick={() => updateStatus(selectedIssue.id, 'In Progress', leader.id)}>
                    <span style={{ fontSize: '1.2rem' }}>⭐</span>
                    <div style={{ textAlign: 'left' }}>
                      <p className="font-semibold text-sm">{leader.name}</p>
                      <p className="text-xs text-muted">{leader.trade_type} · 📞 {leader.phone || 'No phone'}</p>
                    </div>
                    {selectedIssue.assigned_leader_id === leader.id && <span className="badge badge-in-progress" style={{ marginLeft: 'auto' }}>Assigned</span>}
                  </button>
                ))}
                {workforce.filter(w => w.is_team_leader).length === 0 && (
                  <p className="text-muted text-sm">No team leaders yet. Add one in the Workforce tab.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
