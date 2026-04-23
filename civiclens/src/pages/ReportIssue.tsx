import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  MapPin, 
  AlertCircle, 
  CheckCircle2, 
  Upload, 
  X, 
  Shield, 
  Clock, 
  Smartphone, 
  Zap, 
  ArrowRight, 
  Globe,
  Settings,
  Bell,
  Plus,
  Info,
  Lock,
  FileText,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import toast from 'react-hot-toast';

import { MapContainer, TileLayer, Marker, useMapEvents, LayersControl, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// @ts-ignore
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const CATEGORIES = [
  { id: 'emergency', label: 'Emergency', type: 'urgency' },
  { id: 'critical', label: 'Critical', type: 'urgency' },
  { id: 'infrastructure', label: 'Infrastructure', type: 'category' },
  { id: 'public-safety', label: 'Public Safety', type: 'category' },
  { id: 'daily-maintenance', label: 'Daily Maintenance', type: 'category' },
  { id: 'water-sanitation', label: 'Water/Sanitation', type: 'category' },
  { id: 'power-grid', label: 'Power/Grid', type: 'category' },
];

function LocationPicker({ setLocation, setAddress }: { setLocation: any, setAddress: any }) {
  useMapEvents({
    async click(e) {
      setLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
      setAddress(`Lat: ${e.latlng.lat.toFixed(4)}, Lng: ${e.latlng.lng.toFixed(4)} (Fetching Address...)`);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${e.latlng.lat}&lon=${e.latlng.lng}`);
        const data = await res.json();
        if (data && data.display_name) {
          setAddress(data.display_name);
        }
      } catch (err) {
        setAddress(`Lat: ${e.latlng.lat.toFixed(4)}, Lng: ${e.latlng.lng.toFixed(4)} (Manually Selected)`);
      }
    },
  });
  return null;
}

export function ReportIssue() {
  const navigate = useNavigate();
  const [image, setImage] = React.useState<string | null>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('infrastructure');
  const [submitting, setSubmitting] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = React.useState(false);

  const startCamera = async () => {
    try {
      setStreaming(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(console.error);
        }
      }, 100);
    } catch (err) {
      console.error(err);
      toast.error('Camera access denied or unavailable.');
      setStreaming(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const v = videoRef.current;
      const c = canvasRef.current;
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext('2d')?.drawImage(v, 0, 0);
      const dataUrl = c.toDataURL('image/jpeg');
      setImage(dataUrl);
      
      // Stop the stream
      const stream = v.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
      setStreaming(false);

      // Convert to file
      fetch(dataUrl).then(r => r.blob()).then(blob => {
        const file = new File([blob], 'civic_report.jpg', { type: 'image/jpeg' });
        setFile(file);
      });
    }
  };

  const retakePhoto = () => {
    setImage(null);
    setFile(null);
    startCamera();
  };

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setImage(URL.createObjectURL(selectedFile));
    }
  }

  const [location, setLocation] = React.useState<{ lat: number, lng: number } | null>(null);
  const [address, setAddress] = React.useState('Detecting location...');

  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setLocation({ lat, lng });
          setAddress(`Precision Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)} (Fetching Address...)`);
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            if (data && data.display_name) {
              setAddress(data.display_name);
            }
          } catch (err) {
            setAddress(`Precision Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
          }
        },
        (err) => {
          toast.error('Location access denied. Using default coordinates.');
          setLocation({ lat: 12.9716, lng: 77.5946 }); // Default to Bangalore HQ
          setAddress('Bangalore HQ (Manual Override)');
        }
      );
    }
  }, []);

  const handleSubmit = async () => {
    if (!title || !description || !file) {
      toast.error('Please provide a title, description, and an image.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('userCategory', selectedCategory);
      fd.append('lat', (location?.lat || 12.9716).toString());
      fd.append('lng', (location?.lng || 77.5946).toString());
      fd.append('address', address);
      fd.append('image', file);

      const response = await api.post('/issues', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      console.log('[ReportIssue] Report submitted successfully:', response.data.issue.id);
      toast.success('Tactical report submitted successfully! 🚀');
      
      // Navigate with state indicating a new report was added
      navigate('/dashboard', { state: { reportSubmitted: true, reportId: response.data.issue.id } });
    } catch (err: any) {
      console.error('[ReportIssue] Submission error:', err);
      toast.error(err.response?.data?.error || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col">
      {/* Top Navigation Bar (Screenshot Style) */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight text-[#002B5B]">CivicLens</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-slate-400">
            <button onClick={() => navigate('/dashboard')} className="hover:text-blue-600 transition-colors">Dashboard</button>
            <button className="text-blue-600 border-b-2 border-blue-600 pb-1">Reports</button>
            <button onClick={() => navigate('/admin/analytics')} className="hover:text-blue-600 transition-colors">Analysis</button>
            <button onClick={() => navigate('/directory')} className="hover:text-blue-600 transition-colors">Directory</button>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-slate-400" onClick={() => toast('No new notifications', { icon: '🔔' })}>
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-400" onClick={() => toast('Settings panel coming soon...', { icon: '⚙️' })}>
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-12">
        <div className="max-w-6xl mx-auto bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 flex flex-col md:flex-row min-h-[800px]">
          
          {/* Left Sidebar (Guidelines & Activity) */}
          <aside className="w-full md:w-80 bg-slate-50 border-r border-slate-200 p-8 space-y-12">
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-[#002B5B]" />
                <h3 className="font-bold text-sm">Reporting Guidelines</h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ensure your report includes clear visual evidence. Automated metadata will assist our tactical unit in rapid dispatch.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Live photo capture required
                </li>
                <li className="flex items-center gap-3 text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Enable GPS for precise location
                </li>
              </ul>
            </section>

            <section className="space-y-6">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Recent Local Activity</h3>
              <div className="space-y-4">
                {[
                  { title: "Pothole Major Hazard", status: "Resolved", time: "2 hours ago", sector: "Central District", color: "bg-green-500" },
                  { title: "Graffiti Vandalism", status: "High Severity", time: "5 hours ago", sector: "East Sector", color: "bg-orange-500" },
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="w-10 h-10 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                      <img src={`https://picsum.photos/seed/${idx + 50}/40/40`} alt="Activity" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn("text-[8px] px-1.5 py-0.5 rounded text-white font-bold uppercase", item.color)}>{item.status}</span>
                      </div>
                      <p className="text-[9px] text-slate-400 mt-1">{item.time} • {item.sector}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </aside>

          {/* Main Form Content */}
          <div className="flex-1 p-8 md:p-12 flex flex-col relative pb-32">
            <div className="mb-12">
              <h1 className="text-3xl font-bold text-slate-900">Submit Tactical Report</h1>
              <p className="text-sm text-slate-500 mt-2 max-w-2xl leading-relaxed">
                Lodge an official record for civic infrastructure failure or public safety concerns. Use camera or upload gallery photos.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 flex-1 relative">
              {/* Left Column: Image & Metadata */}
              <div className="space-y-8">
                <div className="relative w-full h-[500px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center group overflow-hidden">
                  <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
                  {image ? (
                    <>
                      <img src={image} alt="Evidence" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <button 
                        onClick={retakePhoto} 
                        className="absolute top-4 right-4 w-10 h-10 bg-black/60 hover:bg-red-500 text-white rounded-full flex items-center justify-center transition-colors shadow-lg z-10"
                        title="Remove Image"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </>
                  ) : streaming ? (
                    <>
                      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                        <button onClick={capturePhoto} className="w-14 h-14 bg-white rounded-full border-4 border-slate-300 shadow-xl" />
                        <button onClick={() => { setStreaming(false); videoRef.current?.srcObject?.getTracks().forEach(t=>t.stop()); }} className="w-14 h-14 bg-red-500 hover:bg-red-600 rounded-full shadow-xl flex items-center justify-center transition-colors">
                          <X className="text-white w-6 h-6" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center">
                      <div className="flex gap-6 mb-6">
                        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm cursor-pointer hover:bg-blue-200 transition-colors relative">
                          <Upload className="w-8 h-8" />
                          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} accept="image/*" />
                        </div>
                        <div onClick={startCamera} className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm cursor-pointer hover:bg-emerald-200 transition-colors">
                          <Camera className="w-8 h-8" />
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-900">Upload or Snap Photo</p>
                      <p className="text-[10px] text-slate-400 mt-1">Tap the cloud to upload, or the camera for live snap (Max 20MB)</p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Metadata Analysis</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">GPS Coordinates</p>
                        <p className="text-[11px] font-bold text-slate-900">
                          {location ? `${location.lat.toFixed(4)}° N, ${location.lng.toFixed(4)}° E` : 'Detecting...'}
                        </p>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                      <Clock className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Timestamp</p>
                        <p className="text-[11px] font-bold text-slate-900">{new Date().toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                      <Smartphone className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Capture Device</p>
                        <p className="text-[11px] font-bold text-slate-900">Registered Client</p>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                      <Shield className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Integrity</p>
                        <p className="text-[11px] font-bold text-slate-900">Validated</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Category & Description */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">Issue Category & Urgency</h3>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={cn(
                          "px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all",
                          selectedCategory === cat.id 
                            ? "bg-[#002B5B] text-white shadow-lg" 
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        )}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-900">Issue Title</h3>
                  </div>
                  <Input 
                    placeholder="Brief title for the issue"
                    className="h-12 rounded-xl border-slate-200 focus:ring-blue-500 bg-slate-50/30 text-sm"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-900">Address / Location</h3>
                  </div>
                  <Input 
                    placeholder="E.g., 123 Main St., near Central Park"
                    className="h-12 rounded-xl border-slate-200 focus:ring-blue-500 bg-slate-50/30 text-sm"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-900">Issue Description</h3>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Min. 50 characters</span>
                  </div>
                  <Textarea 
                    placeholder="Please provide specific details regarding the hazard, its duration, and any immediate risks to the public..."
                    className="min-h-[200px] rounded-2xl border-slate-200 focus:ring-blue-500 bg-slate-50/30 p-6 text-sm leading-relaxed"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Map Section */}
            <div className="mt-12 pt-12 border-t border-slate-100">
              <p className="text-sm font-bold text-slate-900 mb-4">Pinpoint Exact Location on Map (Click to Set Coordinate)</p>
              <div className="relative h-72 rounded-2xl overflow-hidden border border-slate-200 shadow-inner z-[5] mb-20">
                <MapContainer 
                  center={[location?.lat || 12.9716, location?.lng || 77.5946]} 
                  zoom={14} 
                  style={{ height: '100%', width: '100%' }}
                >
                  <LayersControl position="topright">
                    <LayersControl.BaseLayer checked name="Map View (Default)">
                      <TileLayer url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" attribution="Google" />
                    </LayersControl.BaseLayer>
                    <LayersControl.BaseLayer name="Satellite View">
                      <TileLayer url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}" attribution="Google" />
                    </LayersControl.BaseLayer>
                    <LayersControl.BaseLayer name="Terrain View">
                      <TileLayer url="https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}" attribution="Google" />
                    </LayersControl.BaseLayer>
                  </LayersControl>
                  <LocationPicker setLocation={setLocation} setAddress={setAddress} />
                  {location && (
                    <Marker position={[location.lat, location.lng]}>
                      <Popup>
                        <div className="font-bold text-slate-900 pb-1 border-b border-slate-100 mb-1 flex items-center gap-2">
                          <AlertCircle className="w-3 h-3 text-red-500" />
                          Selected Hazard Location
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-1">Lat: {location.lat.toFixed(6)}</div>
                        <div className="text-xs font-mono text-slate-500">Lng: {location.lng.toFixed(6)}</div>
                        <div className="text-[10px] text-blue-600 mt-1 font-bold">Precision Coordinates 📍</div>
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>
            </div>

            {/* STICKY BOTTOM ACTION BAR - ensuring the SAVE button is ALWAYS visible! */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-4 shadow-[0_-10px_40px_rgba(0,0,0,0.08)] z-[999] flex justify-between items-center md:pl-64">
              <div className="flex items-center gap-2 text-emerald-600 ml-4 md:ml-12">
                <Lock className="h-5 w-5" />
                <span className="text-[11px] font-bold uppercase tracking-widest hidden sm:inline">Privacy Protected</span>
              </div>
              <div className="flex gap-4 pr-4 md:pr-12">
                <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:bg-slate-100 h-14 px-8 rounded-xl" onClick={() => navigate('/dashboard')}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={submitting}
                  className="bg-[#002B5B] hover:bg-[#001F42] text-white h-14 px-10 rounded-xl font-extrabold text-sm uppercase tracking-[0.1em] shadow-xl shadow-blue-100 flex items-center gap-3"
                >
                  <Upload className="w-5 h-5" />
                  {submitting ? 'Submitting...' : 'SAVE & SUBMIT'}
                </Button>
              </div>
            </div>

          </div>
        </div>

        {/* Page Footer */}
        <footer className="max-w-6xl mx-auto mt-12 flex flex-col md:flex-row items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400 px-8 pb-12">
          <div className="flex items-center gap-4">
            <span className="text-slate-900">CivicLens Foundry</span>
            <span>V2.4.0-TACTICAL</span>
          </div>
          <div className="flex gap-6 mt-4 md:mt-0">
            <button className="hover:text-slate-900 transition-colors">Privacy Policy</button>
            <button className="hover:text-slate-900 transition-colors">Public Dashboard</button>
            <button className="hover:text-slate-900 transition-colors">Emergency Protocol</button>
            <button className="hover:text-slate-900 transition-colors">Contact Unit</button>
          </div>
          <div className="mt-4 md:mt-0">
            © 2023 CivicLens Tactical Solutions. Authority Reserved.
          </div>
        </footer>
      </main>
    </div>
  );
}
