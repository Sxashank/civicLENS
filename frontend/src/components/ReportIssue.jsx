import { useState } from 'react';
import api from '../api';
import CameraCapture from '../components/CameraCapture';
import toast from 'react-hot-toast';
import { MapPin, Brain, AlertTriangle, CheckCircle2, Upload, ChevronDown } from 'lucide-react';

const CATEGORIES = ['Pothole', 'Water Leak', 'Broken Street Light', 'Garbage', 'Sewage', 'Road Damage', 'Tree Hazard', 'Other'];

export default function ReportIssue({ onSuccess }) {
  const [step, setStep] = useState(1); // 1: camera, 2: details, 3: analyzing, 4: done
  const [photoData, setPhotoData] = useState(null); // { file, preview, coords }
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', userCategory: '', address: '' });

  const handlePhotoCapture = (data) => {
    setPhotoData(data);
    setStep(2);
    // Try to reverse geocode
    fetch(`https://nominatim.openstreetmap.org/reverse?lat=${data.coords.lat}&lon=${data.coords.lng}&format=json`)
      .then(r => r.json())
      .then(d => setForm(f => ({ ...f, address: d.display_name?.split(',').slice(0, 3).join(',') || '' })))
      .catch(() => {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photoData) return toast.error('Photo required');
    setStep(3);
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append('image', photoData.file);
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('userCategory', form.userCategory);
      fd.append('address', form.address);
      fd.append('lat', photoData.coords.lat);
      fd.append('lng', photoData.coords.lng);

      const { data } = await api.post('/issues', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(data);
      setStep(4);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Camera
  if (step === 1) return (
    <div className="card animate-in">
      <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '1.2rem' }}>📸</span> Step 1: Live Photo
      </h3>
      <CameraCapture onCapture={handlePhotoCapture} onCancel={() => {}} />
    </div>
  );

  // Step 2: Details form
  if (step === 2) return (
    <div className="animate-in" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>
          📝 Issue Details
        </h3>
        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#3b82f6', background: '#eff6ff', padding: '4px 12px', borderRadius: '999px' }}>
          Step 2 of 2
        </div>
      </div>
      
      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Top Section: Photo Preview & GPS */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
          <div style={{ width: '120px', height: '90px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, background: '#e2e8f0', position: 'relative' }}>
             <img src={photoData.preview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Captured issue" />
             <button onClick={() => setStep(1)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s', ':hover': { opacity: 1 } }} onMouseEnter={(e)=>e.currentTarget.style.opacity=1} onMouseLeave={(e)=>e.currentTarget.style.opacity=0}>
               Retake
             </button>
          </div>
          <div style={{ flex: 1 }}>
             <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
               <MapPin size={14} /> GPS Location Verified
             </p>
             <p style={{ fontSize: '0.85rem', color: '#334155', margin: '0 0 4px 0' }}>{photoData.coords.lat.toFixed(6)}, {photoData.coords.lng.toFixed(6)}</p>
             {form.address && <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>{form.address}</p>}
          </div>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Issue Title *</label>
            <input className="form-input" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.95rem' }} placeholder="E.g. Large pothole blocking lane 2" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Report Category</label>
              <select className="form-input form-select" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.95rem', background: '#fff' }} value={form.userCategory} onChange={e => setForm({...form, userCategory: e.target.value})}>
                <option value="">Let AI automatically decide</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', background: '#eff6ff', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #bfdbfe', alignSelf: 'flex-end', height: '47px' }}>
              <Brain size={16} color="#3b82f6" style={{ marginRight: '8px' }} />
              <span style={{ fontSize: '0.8rem', color: '#1e3a8a', fontWeight: 600 }}>AI Vision will assign severity</span>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Issue Description</label>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>MIN. 10 CHARACTERS</span>
            </div>
            <textarea className="form-input" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.95rem', minHeight: '120px', resize: 'vertical' }} placeholder="Please provide specific details regarding the hazard, its duration, and any immediate risks to the public..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} minLength={10} required />
          </div>

          {/* Action Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
              <Shield size={16} /> Privacy Protected
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button type="button" onClick={() => setStep(1)} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer' }}>
                CANCEL
              </button>
              <button id="submit-report" type="submit" style={{ background: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', padding: '0.875rem 2rem', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Upload size={16} /> SAVE & SUBMIT
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );

  // Step 3: AI analyzing
  if (step === 3) return (
    <div style={{ textAlign: 'center', padding: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(6,182,212,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'spin 2s linear infinite' }}>
        <Brain size={36} color="var(--primary)" />
      </div>
      <div>
        <h3>🔍 Vision AI Analyzing...</h3>
        <p className="text-secondary mt-1">Detecting category, severity score, and checking for nearby duplicates</p>
      </div>
      <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <span>✓ Anti-spoofing check</span>
        <span>✓ GPS validated</span>
        <span>⏳ AI inference...</span>
      </div>
    </div>
  );

  // Step 4: Result
  if (step === 4 && result) {
    const { issue, merged, autoVerified } = result;
    return (
      <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {merged ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔗</div>
            <h2 className="text-purple">Merged with Super Issue!</h2>
            <p className="text-secondary mt-1">Your report was merged with an existing issue nearby. {issue.upvote_count} citizens have reported this.</p>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{autoVerified ? '⚡' : '✅'}</div>
            <h2 className={autoVerified ? 'text-accent' : 'text-success'}>{autoVerified ? 'Auto-Verified & Dispatched!' : 'Report Submitted!'}</h2>
            <p className="text-secondary mt-1">{autoVerified ? 'Your trusted status bypassed admin review. Your issue is live!' : 'Your report is queued for admin review.'}</p>
          </div>
        )}

        {/* AI result card */}
        <div className="card">
          <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Brain size={18} color="var(--primary)" /> AI Analysis Results</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>Category</p>
              <p className="font-semibold">{issue.category}</p>
            </div>
            <div>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>Severity</p>
              <p className="font-semibold" style={{ color: issue.ml_severity_score >= 70 ? 'var(--danger)' : issue.ml_severity_score >= 40 ? 'var(--warning)' : 'var(--success)' }}>
                {issue.ml_severity_score}/100
              </p>
            </div>
          </div>
          <div className="severity-bar mt-2">
            <div className={`severity-fill ${issue.ml_severity_score >= 70 ? 'severity-high' : issue.ml_severity_score >= 40 ? 'severity-medium' : 'severity-low'}`} style={{ width: `${issue.ml_severity_score}%` }} />
          </div>
          {issue.ml_notes && <p className="text-secondary text-sm mt-2" style={{ fontStyle: 'italic' }}>"{issue.ml_notes}"</p>}
        </div>

        <div className="flex gap-1">
          <button className="btn btn-ghost flex-1" onClick={() => { setStep(1); setPhotoData(null); setResult(null); setForm({ title: '', description: '', userCategory: '', address: '' }); }} style={{ justifyContent: 'center' }}>
            Report Another Issue
          </button>
          {onSuccess && <button className="btn btn-primary flex-1" onClick={() => onSuccess(issue)} style={{ justifyContent: 'center' }}>View My Reports →</button>}
        </div>
      </div>
    );
  }

  return null;
}
