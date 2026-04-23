import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';
import ReportIssue from '../components/ReportIssue';
import LiveMap from '../components/LiveMap';
import { getStatusBadgeClass, getSeverityClass, timeAgo, getImageUrl } from '../utils';
import { MapPin, Star, Plus, ChevronRight, FileText, Bell, LogOut, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CitizenDashboard() {
  const { user, logout } = useAuth();
  const [view, setView] = useState('home'); // home | report | issues
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (view === 'issues') fetchIssues();
  }, [view]);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/issues');
      setIssues(data.issues);
    } catch { toast.error('Failed to load issues'); }
    finally { setLoading(false); }
  };

  const trustLevel = user?.trust_points >= 100 ? 'Civic Hero' : user?.trust_points >= 50 ? 'Active Citizen' : 'New Reporter';
  const trustColor = user?.trust_points >= 100 ? 'var(--success)' : user?.trust_points >= 50 ? 'var(--primary)' : 'var(--text-muted)';

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ padding: '0 0 1rem', borderBottom: '1px solid var(--glass-border)', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 700 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p style={{ fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.2 }}>{user?.name}</p>
              <p style={{ fontSize: '0.75rem', color: trustColor, fontWeight: 600 }}>⭐ {trustLevel}</p>
            </div>
          </div>
        </div>

        <div className="sidebar-section">Navigation</div>
        {[
          { id: 'home',   icon: '🏠', label: 'Home' },
          { id: 'map',    icon: '🗺️', label: 'Live Map' },
          { id: 'report', icon: '📸', label: 'Report Issue' },
          { id: 'issues', icon: '📋', label: 'My Reports' },
        ].map(item => (
          <button key={item.id} className={`sidebar-item ${view === item.id ? 'active' : ''}`} onClick={() => setView(item.id)}>
            <span>{item.icon}</span> {item.label}
          </button>
        ))}

        <div style={{ marginTop: 'auto' }}>
          <div style={{ padding: '0.75rem', background: 'rgba(59,130,246,0.08)', borderRadius: '10px', border: '1px solid rgba(59,130,246,0.2)', marginBottom: '0.75rem' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Civic Credits</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{user?.trust_points || 0}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>points earned</p>
          </div>
          <button className="sidebar-item" onClick={() => { logout(); toast.success('Signed out'); }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="dashboard-main">
        {/* Navbar */}
        <div style={{ position: 'fixed', top: 0, left: 240, right: 0, height: '70px', background: 'rgba(8,12,20,0.9)', borderBottom: '1px solid var(--glass-border)', backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', padding: '0 2rem', justifyContent: 'space-between', zIndex: 99 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, background: 'linear-gradient(135deg, #3b82f6, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>CivicLens</span>
          <span className="badge badge-auto-verified"><User size={12} /> Citizen</span>
        </div>

        <div style={{ marginTop: '2rem' }}>
          {/* HOME */}
          {view === 'home' && (
            <div className="animate-in">
              <h2 style={{ marginBottom: '0.5rem' }}>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}! 👋</h2>
              <p className="text-secondary mb-3">Help make your city better by reporting civic issues.</p>

              {/* Trust card */}
              <div className="card mb-3" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(6,182,212,0.08))', border: '1px solid rgba(59,130,246,0.25)' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted text-xs font-bold" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Your Trust Level</p>
                    <p style={{ fontSize: '1.4rem', fontWeight: 800, color: trustColor }}>{trustLevel}</p>
                    <p className="text-secondary text-sm mt-1">{user?.trust_points || 0} Civic Credits • +10 per resolved report</p>
                  </div>
                  <div style={{ fontSize: '3rem' }}>{user?.trust_points >= 100 ? '🏆' : user?.trust_points >= 50 ? '⭐' : '🌱'}</div>
                </div>
                {user?.trust_points >= 50 && (
                  <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: 'rgba(16,185,129,0.12)', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.25)', fontSize: '0.8rem', color: 'var(--success)' }}>
                    ⚡ Your reports may be auto-fast-tracked based on trust + AI confidence!
                  </div>
                )}
              </div>

              {/* Quick actions */}
              <div className="grid-2 mb-3">
                <button className="card" onClick={() => setView('report')} style={{ cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
                  <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', boxShadow: '0 4px 20px var(--primary-glow)' }}>📸</div>
                  <div>
                    <p className="font-semibold">Report Issue</p>
                    <p className="text-secondary text-sm">Live camera + AI detection</p>
                  </div>
                </button>
                <button className="card" onClick={() => setView('issues')} style={{ cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
                  <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg, var(--purple), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', boxShadow: '0 4px 20px var(--purple-glow)' }}>📋</div>
                  <div>
                    <p className="font-semibold">My Reports</p>
                    <p className="text-secondary text-sm">Track your submissions</p>
                  </div>
                </button>
              </div>

              {/* Compact live map */}
              <div className="card mb-3" style={{ padding: '1rem' }}>
                <div className="flex items-center justify-between mb-2">
                  <h3 style={{ margin: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px #10b981' }} />
                    Live Issues Near You
                  </h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setView('map')}>View Full Map →</button>
                </div>
                <LiveMap compact={true} />
              </div>

              {/* How it works */}
              <div className="card">
                <h3 style={{ marginBottom: '1.25rem' }}>How CivicLens Works</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {[
                    { icon: '📸', title: 'Live Photo Only', desc: 'Anti-spoofing: only real-time camera captures accepted. No gallery uploads.' },
                    { icon: '📍', title: 'GPS Validation', desc: 'Your location is verified to ensure you\'re actually at the reported site.' },
                    { icon: '🤖', title: 'AI Analysis', desc: 'Gemini Vision AI scans your photo and assigns category & severity score (1-100).' },
                    { icon: '🔗', title: 'Smart Deduplication', desc: 'Duplicate reports in the same area are merged into a high-priority "Super Issue".' },
                    { icon: '⚡', title: 'Trust Fast-Track', desc: 'High trust citizens bypass admin review — issues are dispatched instantly.' },
                  ].map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{s.icon}</div>
                      <div>
                        <p className="font-semibold text-sm">{s.title}</p>
                        <p className="text-secondary text-xs mt-1">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FULL MAP */}
          {view === 'map' && (
            <div className="animate-in">
              <h2 className="section-title">Live Issue Map</h2>
              <p className="text-secondary mb-3" style={{ marginTop: '-1rem', fontSize: '0.9rem' }}>
                Real-time civic issues in your city. 💧 Cyan = Municipal water dept. data. Click any dot to see details.
              </p>
              <LiveMap />
            </div>
          )}

          {/* REPORT */}
          {view === 'report' && (
            <div className="animate-in">
              <h2 className="section-title">Report a Civic Issue</h2>
              <ReportIssue onSuccess={() => { setView('issues'); fetchIssues(); }} />
            </div>
          )}

          {/* MY ISSUES */}
          {view === 'issues' && (
            <div className="animate-in">
              <div className="flex items-center justify-between mb-3">
                <h2 className="section-title" style={{ margin: 0 }}>My Reports</h2>
                <button className="btn btn-primary btn-sm" onClick={() => setView('report')}><Plus size={14} /> New Report</button>
              </div>

              {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                  {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '280px', borderRadius: '14px' }} />)}
                </div>
              ) : issues.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                  <p style={{ fontSize: '3rem' }}>📋</p>
                  <h3 className="mt-2">No reports yet</h3>
                  <p className="text-secondary mt-1">Report your first civic issue!</p>
                  <button className="btn btn-primary mt-3" onClick={() => setView('report')}>Report Now</button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                  {issues.map(issue => (
                    <div key={issue.id} className="issue-card" onClick={() => setSelectedIssue(issue)}>
                      {issue.image_path && (
                        <img className="issue-card-img" src={getImageUrl(issue.image_path)} alt={issue.title} onError={e => e.target.style.display='none'} />
                      )}
                      <div className="issue-card-body">
                        <div className="flex items-center gap-1 mb-1">
                          <span className={`badge ${getStatusBadgeClass(issue.status)}`}>{issue.status}</span>
                          {issue.is_super_issue ? <span className="badge badge-super">🔗 Super Issue</span> : null}
                          {issue.escalation_level > 1 && <span className="badge badge-critical">L{issue.escalation_level} 🔴</span>}
                        </div>
                        <p className="issue-card-title">{issue.title}</p>
                        <div className="severity-bar mb-1">
                          <div className={`severity-fill ${getSeverityClass(issue.ml_severity_score)}`} style={{ width: `${issue.ml_severity_score}%` }} />
                        </div>
                        <div className="issue-card-meta">
                          <span>🏷️ {issue.category}</span>
                          <span>⚡ {issue.ml_severity_score}/100</span>
                          <span>👥 {issue.upvote_count}</span>
                          <span style={{ marginLeft: 'auto' }}>{timeAgo(issue.created_at)}</span>
                        </div>
                        {issue.assigned_leader_id && (
                          <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--success)' }}>👷 Team dispatched: {issue.leader_name || 'Leader assigned'} {issue.leader_phone ? `· ${issue.leader_phone}` : ''}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Issue Detail Modal */}
      {selectedIssue && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setSelectedIssue(null)}>
          <div className="card-elevated animate-fade" style={{ maxWidth: '560px', width: '100%', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <span className={`badge ${getStatusBadgeClass(selectedIssue.status)}`}>{selectedIssue.status}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIssue(null)}>✕ Close</button>
            </div>
            {selectedIssue.image_path && <img src={getImageUrl(selectedIssue.image_path)} style={{ width: '100%', borderRadius: '10px', marginBottom: '1rem' }} alt="" onError={e => e.target.style.display='none'} />}
            <h3>{selectedIssue.title}</h3>
            <p className="text-secondary text-sm mt-1">{selectedIssue.description}</p>
            <div className="divider" />
            <div className="grid-2 gap-1">
              <div><p className="text-xs text-muted font-bold" style={{ textTransform: 'uppercase' }}>Category</p><p className="font-semibold mt-1">{selectedIssue.category}</p></div>
              <div><p className="text-xs text-muted font-bold" style={{ textTransform: 'uppercase' }}>AI Severity</p><p className="font-semibold mt-1" style={{ color: selectedIssue.ml_severity_score >= 70 ? 'var(--danger)' : 'var(--warning)' }}>{selectedIssue.ml_severity_score}/100</p></div>
              <div><p className="text-xs text-muted font-bold" style={{ textTransform: 'uppercase' }}>Reporters</p><p className="font-semibold mt-1">👥 {selectedIssue.upvote_count}</p></div>
              <div><p className="text-xs text-muted font-bold" style={{ textTransform: 'uppercase' }}>Escalation</p><p className="font-semibold mt-1">Level {selectedIssue.escalation_level}</p></div>
            </div>
            {selectedIssue.ml_notes && <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(59,130,246,0.08)', borderRadius: '8px', border: '1px solid rgba(59,130,246,0.2)' }}><p style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>🤖 "{selectedIssue.ml_notes}"</p></div>}
          </div>
        </div>
      )}
    </div>
  );
}
