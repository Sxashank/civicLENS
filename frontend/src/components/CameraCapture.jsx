import { useRef, useState, useCallback } from 'react';
import { Camera, X, RotateCcw, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CameraCapture({ onCapture, onCancel }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [streaming, setStreaming] = useState(false);
  const [captured, setCaptured] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle'); // idle | checking | ok | error
  const [coords, setCoords] = useState(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      setStreaming(true);

      // Get GPS immediately
      setGpsStatus('checking');
      navigator.geolocation.getCurrentPosition(
        pos => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
          setGpsStatus('ok');
        },
        () => {
          setGpsStatus('error');
          toast.error('GPS required for live reporting. Please enable location.');
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } catch (err) {
      toast.error('Camera access denied. Please allow camera permission.');
    }
  }, []);

  const stopStream = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setStreaming(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const v = videoRef.current;
    const c = canvasRef.current;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.85);
    setCaptured(dataUrl);
    stopStream();
  };

  const retake = () => {
    setCaptured(null);
    startCamera();
  };

  const confirm = () => {
    if (!coords && gpsStatus !== 'ok') {
      toast.error('GPS location required to submit report');
      return;
    }
    // Convert dataUrl to blob
    fetch(captured).then(r => r.blob()).then(blob => {
      const file = new File([blob], 'civic_report.jpg', { type: 'image/jpeg' });
      onCapture({ file, preview: captured, coords });
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* GPS Status bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', borderRadius: '8px',
        background: gpsStatus === 'ok' ? 'rgba(16,185,129,0.12)' : gpsStatus === 'error' ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.1)',
        border: `1px solid ${gpsStatus === 'ok' ? 'rgba(16,185,129,0.3)' : gpsStatus === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.2)'}` }}>
        {gpsStatus === 'ok' ? <CheckCircle size={16} color="var(--success)" /> : gpsStatus === 'error' ? <AlertCircle size={16} color="var(--danger)" /> : <div className="loading-spinner" style={{ width: 16, height: 16 }} />}
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: gpsStatus === 'ok' ? 'var(--success)' : gpsStatus === 'error' ? 'var(--danger)' : 'var(--warning)' }}>
          {gpsStatus === 'idle' ? 'GPS not started' : gpsStatus === 'checking' ? 'Acquiring GPS...' : gpsStatus === 'ok' ? `GPS locked (±${coords?.accuracy?.toFixed(0)}m)` : 'GPS unavailable'}
        </span>
        {coords && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</span>}
      </div>

      {/* Camera view */}
      {!streaming && !captured && (
        <div style={{ aspectRatio: '4/3', background: 'rgba(0,0,0,0.4)', borderRadius: '14px', border: '2px dashed rgba(59,130,246,0.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
          <Camera size={48} color="rgba(59,130,246,0.5)" />
          <p className="text-secondary" style={{ fontSize: '0.9rem', textAlign: 'center' }}>Live camera only — gallery uploads not permitted<br/><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Anti-spoofing protection active</span></p>
          <button id="start-camera" className="btn btn-primary" onClick={startCamera}>
            <Camera size={18} /> Start Live Camera
          </button>
        </div>
      )}

      {streaming && (
        <div className="camera-container">
          <video ref={videoRef} className="camera-video" autoPlay playsInline muted />
          <div className="camera-overlay">
            <div className="camera-corner tl" />
            <div className="camera-corner tr" />
            <div className="camera-corner bl" />
            <div className="camera-corner br" />
          </div>
          <div style={{ position: 'absolute', bottom: '1.5rem', left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <button id="capture-photo" className="capture-btn" onClick={capturePhoto}>
              <Camera size={28} color="white" />
            </button>
          </div>
        </div>
      )}

      {captured && (
        <div style={{ borderRadius: '14px', overflow: 'hidden', position: 'relative' }}>
          <img src={captured} style={{ width: '100%', display: 'block' }} alt="Captured" />
          <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-ghost btn-sm" onClick={retake}><RotateCcw size={14} /> Retake</button>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div className="flex gap-1 justify-between">
        <button className="btn btn-ghost" onClick={() => { stopStream(); onCancel(); }}><X size={18} /> Cancel</button>
        {captured && (
          <button id="confirm-photo" className="btn btn-success" onClick={confirm} disabled={gpsStatus === 'error'}>
            <CheckCircle size={18} /> Use This Photo
          </button>
        )}
      </div>
    </div>
  );
}
