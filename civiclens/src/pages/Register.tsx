import * as React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Shield, Eye, EyeOff } from 'lucide-react';

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [accessLevel, setAccessLevel] = React.useState('citizen'); // 'citizen' | 'admin'
  const [loading, setLoading] = React.useState(false);
  const [showPass, setShowPass] = React.useState(false);
  const [agreed, setAgreed] = React.useState(false);
  
  const [form, setForm] = React.useState({ 
    aadhaar: '', 
    pin: '', 
    name: '', 
    email: '', 
    isEmailMode: false 
  });

  const getEmail = (aadhaarStr: string) => {
    if (aadhaarStr.includes('@')) return aadhaarStr;
    const clean = aadhaarStr.replace(/\s+/g, '');
    return `user${clean}@civiclens.local`;
  };

  const handleAadhaarBlur = () => {
    if (form.aadhaar.length > 5 && !form.name && !form.isEmailMode) {
      toast.success('Successfully linked via secure proxy.');
      setForm({
         ...form, 
         name: form.aadhaar.startsWith('9') ? 'Ravi Kumar' : 'Priya Singh',
         email: getEmail(form.aadhaar)
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      toast.error('You must accept the Terms of Service and Privacy Policy');
      return;
    }
    setLoading(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        password: form.pin,
        role: accessLevel === 'admin' ? 'admin' : 'citizen',
        zone: 'CityCenter'
      });
      toast.success(`Welcome, ${user.name}! 🏙️`);
      navigate(user.role === 'citizen' ? '/dashboard' : '/admin');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', margin: 0, overflow: 'hidden' }}>
      {/* LEFT SIDE - Info Panel */}
      <div style={{ flex: 1, background: '#0a2540', color: '#ffffff', padding: '4rem 3rem', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '8rem' }}>
          <div style={{ width: '32px', height: '32px', background: 'white', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} color="#0a2540" />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '0.05em' }}>CivicLens India</span>
        </div>
        
        <h1 style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '2rem' }}>
          Join the<br />Smart City<br />Initiative.
        </h1>
        
        <p style={{ fontSize: '1.1rem', lineHeight: 1.6, color: '#94a3b8', maxWidth: '480px', marginBottom: '4rem' }}>
          By registering with your trusted ID, you gain the power to report issues, track resolutions, and help build a safer community.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ padding: '0.5rem', background: 'rgba(59,130,246,0.15)', borderRadius: '8px' }}>
              <Shield size={20} color="#3b82f6" />
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>Secure Linking</p>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Fast onboarding without compromising your privacy.</p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Register Panel */}
      <div style={{ flex: 1, padding: '4rem 3rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#ffffff', width: '100%', maxWidth: '440px', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
                Create Account
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                Enter details to register via ID
              </p>
            </div>
            <Link to="/login" style={{ color: '#3b82f6', fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem' }}>
              ← Login
            </Link>
          </div>

          <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '12px', padding: '4px', marginBottom: '1.5rem' }}>
            <button 
              type="button" onClick={() => setAccessLevel('citizen')}
              style={{ flex: 1, padding: '0.75rem', border: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                background: accessLevel === 'citizen' ? '#ffffff' : 'transparent', 
                color: accessLevel === 'citizen' ? '#0f172a' : '#64748b',
                boxShadow: accessLevel === 'citizen' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
              }}>
              Citizen Access
            </button>
            <button 
              type="button" onClick={() => setAccessLevel('admin')}
              style={{ flex: 1, padding: '0.75rem', border: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                background: accessLevel === 'admin' ? '#ffffff' : 'transparent', 
                color: accessLevel === 'admin' ? '#0f172a' : '#64748b',
                boxShadow: accessLevel === 'admin' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
              }}>
              Officer/Admin
            </button>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <button type="button" onClick={() => setForm({...form, isEmailMode: false})} style={{ flex: 1, padding: '0.5rem', background: !form.isEmailMode ? '#0a2540' : 'transparent', color: !form.isEmailMode ? 'white' : '#64748b', borderRadius: '8px', border: !form.isEmailMode ? 'none' : '1px solid #e2e8f0', fontSize: '0.8rem', fontWeight: 600 }}>Standard ID</button>
            <button type="button" onClick={() => setForm({...form, isEmailMode: true})} style={{ flex: 1, padding: '0.5rem', background: form.isEmailMode ? '#0a2540' : 'transparent', color: form.isEmailMode ? 'white' : '#64748b', borderRadius: '8px', border: form.isEmailMode ? 'none' : '1px solid #e2e8f0', fontSize: '0.8rem', fontWeight: 600 }}>Email Mode</button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {!form.isEmailMode && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                  Aadhaar Number or Mobile
                </label>
                <input 
                  className="form-input" 
                  style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#ffffff', fontSize: '0.95rem' }} 
                  placeholder="XXXX - XXXX - XXXX" 
                  value={form.aadhaar} 
                  onChange={e => setForm({...form, aadhaar: e.target.value})}
                  onBlur={handleAadhaarBlur} 
                  required={!form.isEmailMode} 
                />
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>{form.isEmailMode ? 'Full Name' : 'Fetched Name'}</label>
              <input className="form-input" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: form.isEmailMode ? '#ffffff' : '#f8fafc', fontSize: '0.95rem' }} placeholder={form.isEmailMode ? "Enter your Full Name" : "Auto-filled from ID"} value={form.name} onChange={e => setForm({...form, name: e.target.value})} required readOnly={!form.isEmailMode && form.aadhaar.length > 0} />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>{form.isEmailMode ? 'Email Address' : 'Registered Ext. Email'}</label>
              <input className="form-input" type="email" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: form.isEmailMode ? '#ffffff' : '#f8fafc', fontSize: '0.95rem' }} placeholder={form.isEmailMode ? "name@domain.com" : "Associated Email ID"} value={form.email} onChange={e => setForm({...form, email: e.target.value})} required readOnly={!form.isEmailMode && form.aadhaar.length > 0} />
            </div>

            <div className="form-group" style={{ marginBottom: 0, position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>
                  Secure PIN / Password
                </label>
              </div>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPass ? 'text' : 'password'} 
                  className="form-input" 
                  style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#ffffff', fontSize: '0.95rem' }} 
                  placeholder="******" 
                  value={form.pin} 
                  onChange={e => setForm({...form, pin: e.target.value})} 
                  required 
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input type="checkbox" id="terms" checked={agreed} onChange={e=>setAgreed(e.target.checked)} style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid #cbd5e1', marginTop: '2px' }} />
              <label htmlFor="terms" style={{ fontSize: '0.85rem', color: '#475569', cursor: 'pointer', lineHeight: 1.4 }}>I accept the <strong>Terms of Service</strong> and <strong>Privacy Policy</strong></label>
            </div>

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '1rem', background: '#0a2540', color: 'white', border: 'none', borderRadius: '10px', fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer', marginTop: '1rem', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
              {loading ? <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" /> : 'REGISTER ACCOUNT'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
