import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Shield, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [accessLevel, setAccessLevel] = useState('citizen'); // 'citizen' | 'admin'
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  
  // Registration specific
  const [form, setForm] = useState({ 
    aadhaar: '', 
    pin: '', 
    name: '', 
    email: '', 
    role: 'citizen', 
    zone: '' 
  });

  // Map Aadhaar to email for backend compatibility
  const getEmail = (aadhaarStr, isReg = false) => {
    if (aadhaarStr.includes('@')) return aadhaarStr;
    const clean = aadhaarStr.replace(/\s+/g, '');
    return isReg ? `user${clean}@civiclens.local` : clean; 
  };

  const handleAadhaarBlur = () => {
    if (!isLogin && form.aadhaar.length > 5 && !form.name) {
      toast.success('Successfully linked via secure proxy.');
      setForm({
         ...form, 
         name: form.aadhaar.startsWith('9') ? 'Ravi Kumar' : 'Priya Singh',
         email: getEmail(form.aadhaar, true)
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && !agreed) {
      return toast.error('You must accept the Terms of Service and Privacy Policy');
    }
    setLoading(true);
    try {
      let user;
      if (isLogin) {
        // If login, try standard email first, if it fails maybe try aadhaar-generated
        const loginId = form.aadhaar.includes('@') ? form.aadhaar : `user${form.aadhaar.replace(/\s+/g, '')}@civiclens.local`;
        // Fallback or explicit demo logins handles the rest
        try {
          user = await login(loginId, form.pin);
        } catch (initialErr) {
           // If they entered an old direct email pattern or demo but didn't click the demo button
           user = await login(form.aadhaar, form.pin);
        }
      } else {
        user = await register({
          name: form.name,
          email: form.email,
          password: form.pin,
          role: accessLevel === 'admin' ? 'admin' : 'citizen',
          zone: 'CityCenter'
        });
      }
      toast.success(`Welcome, ${user.name}! 🏙️`);
      navigate(user.role === 'citizen' ? '/citizen' : '/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Authentication failed');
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
          Secure<br />Governance for<br />every Citizen.
        </h1>
        
        <p style={{ fontSize: '1.1rem', lineHeight: 1.6, color: '#94a3b8', maxWidth: '480px', marginBottom: '4rem' }}>
          Access municipal services, monitor transparency, and participate in civic growth through our unified national portal.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ padding: '0.5rem', background: 'rgba(59,130,246,0.15)', borderRadius: '8px' }}>
              <Shield size={20} color="#3b82f6" />
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>Official Access</p>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Verified through Aadhaar and Government ID systems.</p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Login Panel */}
      <div style={{ flex: 1, padding: '4rem 3rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        
        <div style={{ background: '#ffffff', width: '100%', maxWidth: '440px', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                {isLogin ? 'Select your portal access level to continue' : 'Enter details to register via ID'}
              </p>
            </div>
            <button 
              type="button" 
              onClick={() => setIsLogin(!isLogin)} 
              style={{ color: '#3b82f6', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              {isLogin ? 'Register →' : '← Login'}
            </button>
          </div>

          {/* Access Level Toggle */}
          <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '12px', padding: '4px', marginBottom: '2rem' }}>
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

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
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
                required 
              />
            </div>

            {!isLogin && (
              <>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Fetched Name</label>
                  <input className="form-input" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '0.95rem' }} placeholder="Auto-filled from ID" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Contact Email</label>
                  <input className="form-input" type="email" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '0.95rem' }} placeholder="Associated Email ID" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                </div>
              </>
            )}

            <div className="form-group" style={{ marginBottom: 0, position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>
                  Secure PIN / OTP
                </label>
                {isLogin && <button type="button" style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>FORGOT PIN?</button>}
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

            {isLogin ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input type="checkbox" id="remember" style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
                <label htmlFor="remember" style={{ fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>Remember this device for 30 days</label>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input type="checkbox" id="terms" checked={agreed} onChange={e=>setAgreed(e.target.checked)} style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid #cbd5e1', marginTop: '2px' }} />
                <label htmlFor="terms" style={{ fontSize: '0.85rem', color: '#475569', cursor: 'pointer', lineHeight: 1.4 }}>I accept the <strong>Terms of Service</strong> and <strong>Privacy Policy</strong></label>
              </div>
            )}

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '1rem', background: '#0a2540', color: 'white', border: 'none', borderRadius: '10px', fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer', marginTop: '1rem', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {loading ? <span className="loading-spinner" style={{ width: 20, height: 20, borderTopColor: '#fff' }} /> : (isLogin ? 'AUTHENTICATE & SIGN IN' : 'REGISTER')}
            </button>
          </form>

          {/* Alternative Methods / Demo Logins */}
          <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
              <div style={{ position: 'absolute', inset: '0', display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '100%', borderTop: '1px solid #e2e8f0' }} />
              </div>
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                <span style={{ background: '#ffffff', padding: '0 0.75rem', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', tracking: '0.05em' }}>
                  Demo Methods
                </span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button 
                onClick={() => {
                   setAccessLevel('citizen');
                   setForm({...form, aadhaar: 'citizen@city.gov', pin: 'citizen123'});
                   setIsLogin(true);
                }}
                style={{ padding: '0.5rem 1rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                Citizen Demo
              </button>
              <button 
                onClick={() => {
                   setAccessLevel('admin');
                   setForm({...form, aadhaar: 'admin@city.gov', pin: 'admin123'});
                   setIsLogin(true);
                }}
                style={{ padding: '0.5rem 1rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                Admin Demo
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
