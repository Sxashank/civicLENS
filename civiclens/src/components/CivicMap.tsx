import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, LayersControl, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Issue, ZoneCluster, IssuePriority } from '@/types';
import { cn } from '@/lib/utils';
import { Shield, Zap, Info, MapPin, Navigation, AlertCircle, Clock, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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

interface MapProps {
  issues: Issue[];
  clusters: ZoneCluster[];
  showClusters?: boolean;
  showHeatmap?: boolean;
  onMarkerClick?: (issueId: string) => void;
  center?: [number, number];
  zoom?: number;
}

const getPriorityColor = (priority: IssuePriority) => {
  switch (priority) {
    case 'urgent': return '#ef4444'; // red-500
    case 'high': return '#f97316'; // orange-500
    case 'medium': return '#eab308'; // yellow-500
    case 'low': return '#22c55e'; // green-500
    default: return '#3b82f6'; // blue-500
  }
};

// Custom component to handle map movement
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  React.useEffect(() => {
    map.setView(center, Math.max(zoom, 12));
  }, [center, zoom, map]);
  return null;
}

export function CivicMap({ 
  issues, 
  clusters, 
  showClusters = true, 
  onMarkerClick,
  center,
  zoom = 13
}: MapProps) {
  // Use provided center or fallback to Bangalore or first issue
  const mapCenter: [number, number] = center || (issues.length > 0 && (issues[0].lat || (issues[0] as any).location?.lat) 
    ? [(issues[0].lat || (issues[0] as any).location?.lat), (issues[0].lng || (issues[0] as any).location?.lng)] 
    : [12.9716, 77.5946]);

  // Create custom marker icons for different priorities
  const createCustomIcon = (priority: IssuePriority | string, status: string) => {
    const color = getPriorityColor(priority as any);
    const isResolved = status === 'Resolved';
    
    return L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="
          background-color: ${isResolved ? '#10b981' : color};
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 0 15px ${isResolved ? '#10b981' : color}bb;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        " class="marker-glow">
          ${!isResolved ? `<div style="
            width: 34px;
            height: 34px;
            background-color: ${color}33;
            border-radius: 50%;
            position: absolute;
            animation: pulse-ring 2s infinite cubic-bezier(0.21, 0.61, 0.35, 1);
          "></div>` : ''}
        </div>
      `,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
  };

  return (
    <div className="relative w-full h-full min-h-[500px] bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/20 shadow-2xl group">
      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.5); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
        .leaflet-container {
          background: #0f172a !important;
          width: 100%;
          height: 100%;
        }
        .marker-glow:hover {
          transform: scale(1.4);
          z-index: 1000 !important;
        }
        .leaflet-tooltip {
          background: rgba(15, 23, 42, 0.95) !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          color: white !important;
          border-radius: 8px !important;
          padding: 8px 12px !important;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
          backdrop-filter: blur(8px);
        }
        .leaflet-popup-content-wrapper {
          background: rgba(15, 23, 42, 0.95) !important;
          color: white !important;
          border-radius: 12px !important;
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .leaflet-popup-tip {
          background: rgba(15, 23, 42, 0.95) !important;
        }
      `}</style>

      <MapContainer 
        center={mapCenter} 
        zoom={zoom} 
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <MapController center={mapCenter} zoom={zoom} />
        
        <LayersControl position="topright">
          <LayersControl.BaseLayer name="Dark Tactical View">
            <TileLayer
              attribution='&copy; CARTO'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Google Satellite" checked>
            <TileLayer
              url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
              attribution="Google"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Google Hybrid">
            <TileLayer
              url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
              attribution="Google"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Google Terrain">
            <TileLayer
              url="https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}"
              attribution="Google"
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {/* Dynamic Clusters (Super Issues) */}
        {showClusters && clusters.map((cluster) => (
          <Circle
            key={cluster.id}
            center={[cluster.center.lat, cluster.center.lng]}
            radius={cluster.radius * 2}
            pathOptions={{
              color: getPriorityColor(cluster.priority),
              fillColor: getPriorityColor(cluster.priority),
              fillOpacity: 0.1,
              dashArray: '10, 10',
              weight: 2
            }}
          >
            <Popup>
              <div className="p-2 min-w-[180px]">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-orange-500" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tactical Alert Zone</span>
                </div>
                <p className="text-sm font-bold text-white">{cluster.label}</p>
                <div className="mt-2 pt-2 border-t border-white/10 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400">Activity Level</span>
                  <span className="text-[10px] font-bold text-orange-400 uppercase">High Intensity</span>
                </div>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Real Issue Markers */}
        {issues.map((issue) => {
          const lat = issue.lat ?? (issue as any).location?.lat ?? 12.9716;
          const lng = issue.lng ?? (issue as any).location?.lng ?? 77.5946;
          const severity = issue.ml_severity_score ?? 50;
          const priority: IssuePriority = severity >= 80 ? 'urgent' : severity >= 60 ? 'high' : severity >= 30 ? 'medium' : 'low';
          
          return (
            <Marker 
              key={issue.id} 
              position={[lat, lng]}
              icon={createCustomIcon(priority, issue.status)}
              eventHandlers={{
                click: () => onMarkerClick?.(issue.id)
              }}
            >
              <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getPriorityColor(priority) }}></div>
                    <span className="font-bold text-xs">{issue.title}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-tighter">{issue.status} • {issue.category || 'General'}</span>
                </div>
              </Tooltip>
              <Popup closeButton={false}>
                <div className="p-3 min-w-[220px] space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className={cn(
                      "text-[9px] font-extrabold uppercase",
                      issue.status === 'Resolved' ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
                    )}>
                      {issue.status}
                    </Badge>
                    <div className="flex items-center gap-1 text-[9px] text-slate-400 font-mono">
                      <Clock className="h-3 w-3" />
                      14:02 PM
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-sm text-white leading-tight">{issue.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{issue.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="bg-slate-800/50 p-2 rounded-lg border border-white/5">
                      <p className="text-[8px] font-bold text-slate-500 uppercase">AI Severity</p>
                      <p className="text-xs font-black text-slate-200">{severity}%</p>
                    </div>
                    <div className="bg-slate-800/50 p-2 rounded-lg border border-white/5">
                      <p className="text-[8px] font-bold text-slate-500 uppercase">Priority</p>
                      <p className="text-xs font-black uppercase" style={{ color: getPriorityColor(priority) }}>{priority}</p>
                    </div>
                  </div>

                  <Button 
                    onClick={() => onMarkerClick?.(issue.id)}
                    className="w-full h-10 mt-2 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-widest gap-2 rounded-xl shadow-lg shadow-blue-900/40"
                  >
                    <Eye className="h-4 w-4" />
                    Inspect Details
                  </Button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Side Overlays */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 z-[1001]">
        <div className="bg-slate-950/80 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl w-56">
          <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
            <Zap className="h-3 w-3" />
            Tactical Intelligence
          </h4>
          <div className="space-y-3">
            {[
              { label: 'Critical Failure', count: issues.filter(i => (i.ml_severity_score || 0) >= 80).length, color: 'bg-red-500' },
              { label: 'Active Dispatch', count: issues.filter(i => i.assigned_leader_id).length, color: 'bg-blue-500' },
              { label: 'Analysis Pending', count: issues.filter(i => i.status === 'Admin Review').length, color: 'bg-orange-500' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn("w-1.5 h-1.5 rounded-full", item.color)}></div>
                  <span className="text-[10px] text-slate-300 font-bold uppercase">{item.label}</span>
                </div>
                <span className="text-xs font-black text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Precision Banner */}
      <AnimatePresence>
        <motion.div 
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-6 left-6 right-6 flex justify-center z-[1001] pointer-events-none"
        >
          <div className="bg-slate-950/90 backdrop-blur-2xl border border-white/10 px-6 py-3 rounded-full shadow-2xl flex items-center gap-8 pointer-events-auto">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">System Online</span>
            </div>
            <div className="h-4 w-px bg-white/10"></div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Shield className="h-3 w-3 text-blue-400" />
                <span className="text-[10px] font-black text-white uppercase">Precision: 99.1%</span>
              </div>
              <div className="flex items-center gap-2">
                <Navigation className="h-3 w-3 text-purple-400" />
                <span className="text-[10px] font-black text-white uppercase">Sync: 12ms</span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// Internal UI Components
function Badge({ className, children }: { className?: string, children: React.ReactNode }) {
  return <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-black", className)}>{children}</span>;
}

function Button({ className, onClick, children }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn("inline-flex items-center justify-center transition-all duration-200 transform active:scale-95 cursor-pointer", className)}
    >
      {children}
    </button>
  );
}
