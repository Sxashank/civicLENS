import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Clock, 
  MoreHorizontal, 
  Search, 
  Filter, 
  Map as MapIcon, 
  AlertCircle, 
  Users,
  Info,
  Bell,
  Settings,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Zap,
  ChevronRight,
  HelpCircle,
  Plus,
  Shield,
  Send,
  Radio,
  GanttChartSquare,
  Network
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MOCK_CLUSTERS } from '@/mockData';
import { IssueStatus, IssuePriority } from '@/types';
import { CivicMap } from '@/components/CivicMap';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export function AdminDashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = React.useState('');
  const { user } = useAuth();
  const [issues, setIssues] = React.useState<any[]>([]);
  const [stats, setStats] = React.useState<any>(null);
  const [workers, setWorkers] = React.useState<any[]>([]);
  const [clusters, setClusters] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchAdminData = React.useCallback(async () => {
    try {
      const [issuesRes, statsRes, workersRes, clustersRes] = await Promise.all([
        api.get('/issues?limit=100'),
        api.get('/issues/stats/summary'),
        api.get('/workforce'),
        api.get('/issues/clusters')
      ]);
      setIssues(issuesRes.data.issues || []);
      setStats(statsRes.data);
      setWorkers(workersRes.data || []);
      setClusters(clustersRes.data || []);
    } catch (err) {
      console.error('[AdminDashboard] Sync Error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAdminData();
    const interval = setInterval(fetchAdminData, 10000);
    return () => clearInterval(interval);
  }, [fetchAdminData]);

  if (!user) return null;

  const rapidActions = [
    { title: 'Deploy Emergency', subtitle: 'Rapid Unit Dispatch', icon: Send, color: 'text-red-500', bg: 'bg-red-500/10' },
    { title: 'Broadcast Alert', subtitle: 'Mass Notification', icon: Radio, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { title: 'System Sync', subtitle: 'Calibrate Sensors', icon: Zap, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Resource Audit', subtitle: 'Asset Inventory', icon: GanttChartSquare, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white selection:bg-blue-100">
      {/* Top Tactical Header */}
      <header className="h-16 border-b border-slate-100 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md sticky top-0 z-50 shrink-0">
        <div className="flex items-center gap-6 flex-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#002B5B] rounded-lg flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="font-black text-xl tracking-tighter text-[#002B5B] uppercase">CivicCommand</span>
          </div>
          <div className="relative w-full max-w-md hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search field units, tasks, or active sectors..." 
              className="pl-10 h-10 bg-slate-50 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-blue-500/20 text-sm transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-full border border-slate-100 mr-4">
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-500 uppercase">Comm Link Active</span>
            </div>
            <div className="h-3 w-px bg-slate-200"></div>
            <span className="text-[10px] font-black text-blue-600 uppercase">Sector 12: Operational</span>
          </div>
          
          <Button variant="ghost" size="icon" className="text-slate-500 hover:bg-slate-50 rounded-xl relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-500 hover:bg-slate-50 rounded-xl" onClick={() => navigate('/settings')}>
            <Settings className="h-5 w-5" />
          </Button>
          
          <div className="h-8 w-px bg-slate-100 mx-1"></div>
          
          <div className="flex items-center gap-3 pl-2">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-slate-900 uppercase leading-none">{user.name}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Senior Commissioner</p>
            </div>
            <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
              <AvatarImage src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
              <AvatarFallback className="font-black bg-blue-50 text-blue-600 uppercase">{user.name.substring(0, 2)}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-slate-50/30">
        <div className="max-w-[1700px] mx-auto p-8 space-y-8">
          
          {/* Dashboard Intelligence Summary */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Network className="h-4 w-4 text-blue-600" />
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Command Overview</span>
              </div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">Operations Center</h1>
              <p className="text-slate-500 mt-2 font-medium">Real-time tactical spatial intelligence and workforce mobilization.</p>
            </div>
            
            {/* Rapid Action Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {rapidActions.map((action, i) => (
                <motion.button
                  key={i}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toast(`Initiating ${action.title}...`, { icon: '🚀' })}
                  className="flex flex-col items-center justify-center p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-xl hover:border-blue-100 transition-all min-w-[120px]"
                >
                  <div className={cn("p-2 rounded-xl mb-2", action.bg)}>
                    <action.icon className={cn("h-4 w-4", action.color)} />
                  </div>
                  <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{action.title}</span>
                  <span className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">{action.subtitle}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Core Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { label: 'Avg Dispatch', value: '8.2', unit: 'min', change: '-1.4m', trend: 'up', icon: Send },
              { label: 'Citizen Trust', value: '4.9', unit: '/5.0', change: '+0.2', trend: 'up', icon: TrendingUp },
              { label: 'Active Tasks', value: issues.filter(i => i.status !== 'Resolved').length, unit: 'units', change: '+3', trend: 'down', icon: Activity },
              { label: 'Power Draw', value: '1.2', unit: 'MW', change: 'Stable', trend: 'neutral', icon: Zap },
              { label: 'Safety Index', value: '96', unit: '%', change: '+4%', trend: 'up', icon: Shield },
            ].map((stat, i) => (
              <Card key={i} className="border-none shadow-sm bg-white overflow-hidden group">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-blue-50 transition-colors">
                    <stat.icon className="h-5 w-5 text-slate-600 group-hover:text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-slate-900 leading-none">{stat.value}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{stat.unit}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Tactical Spatial Intelligence Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* High Impact Map Control */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-extrabold text-lg text-slate-800">Tactical Intelligence</h3>
                  <Badge className="bg-blue-600 text-white border-none text-[9px] font-black uppercase">Live Spatial Sync</Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50">Filter Priority</Button>
                </div>
              </div>
              
              <div className="h-[600px] shadow-2xl rounded-[2.5rem] overflow-hidden border-8 border-white group relative">
                <CivicMap 
                  issues={issues} 
                  clusters={clusters} 
                  onMarkerClick={(id) => navigate(`/issues/${id}`)} 
                />
              </div>
            </div>

            {/* Field Units Dispatch Management */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-800">Unit Dispatch</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">42 Teams in Sector 12</p>
                </div>
                <Button 
                  onClick={() => navigate('/admin/workforce')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-900 h-10 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest border-none transition-all"
                >
                  Full Roster
                </Button>
              </div>

              <div className="space-y-4">
                <AnimatePresence>
                  {workers.slice(0, 5).map((worker, idx) => (
                    <motion.div
                      key={worker.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="border-none shadow-sm bg-white hover:shadow-md transition-all cursor-pointer group rounded-2xl">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="relative">
                              <Avatar className="h-12 w-12 border border-slate-100 rounded-xl">
                                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${worker.name}`} />
                                <AvatarFallback className="font-black bg-slate-50 text-slate-400">{worker.name.substring(0, 2)}</AvatarFallback>
                              </Avatar>
                              <div className={cn(
                                "absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm",
                                !worker.available ? "bg-blue-500" : "bg-emerald-500"
                              )}></div>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h4 className="font-extrabold text-sm text-slate-900 tracking-tight truncate uppercase">Unit {worker.id.substring(0, 4)}</h4>
                                <Badge className={cn(
                                  "text-[8px] font-black uppercase tracking-widest px-2 py-0 border-none",
                                  !worker.available ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
                                )}>
                                  {!worker.available ? "Deployed" : "Ready"}
                                </Badge>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{worker.name} • {worker.trade_type}</p>
                              
                              <div className="mt-4 grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Active Task</p>
                                  <p className="text-[10px] font-extrabold text-slate-700 truncate">{!worker.available ? "Repairing Zone 4-A" : "Patrolling HQ"}</p>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">ETA/Availability</p>
                                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{!worker.available ? "14m 20s" : "Immediate"}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="pt-2">
                <Card className="bg-[#002B5B] border-none rounded-3xl overflow-hidden relative group">
                  <div className="absolute inset-0 bg-blue-400/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CardContent className="p-6 text-center space-y-4">
                    <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto backdrop-blur-md border border-white/10">
                      <Plus className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">Onboard New Unit</h4>
                      <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-1">Expand Tactical Workforce</p>
                    </div>
                    <Button 
                      className="w-full h-12 bg-white hover:bg-blue-50 text-[#002B5B] font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Register Personnel
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
          
          {/* Critical Activity Feed */}
          <section className="space-y-6">
             <div className="flex items-center justify-between">
                <h3 className="font-black text-xl text-slate-900 uppercase tracking-tighter italic">Tactical Feed</h3>
                <Button variant="outline" className="h-9 border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest">Archive History</Button>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {issues.slice(0, 4).map((issue, i) => (
                  <motion.div
                    key={issue.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="border-none shadow-sm bg-white hover:shadow-xl transition-all h-full rounded-2xl overflow-hidden flex flex-col">
                       <div className="relative aspect-video overflow-hidden group/img">
                          <img 
                            src={issue.image_path ? `http://localhost:5001/uploads/${issue.image_path}` : `https://picsum.photos/seed/${i+100}/800/600`} 
                            className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                            alt="Incident"
                          />
                          <div className="absolute top-3 left-3 flex gap-2">
                             <Badge className={cn(
                               "px-2 py-0.5 border-none font-black uppercase tracking-widest",
                               (issue.ml_severity_score || 0) >= 70 ? "bg-red-500 text-white" : "bg-blue-600 text-white"
                             )}>
                                {(issue.ml_severity_score || 0) >= 70 ? "Emergency" : "Infrastructure"}
                             </Badge>
                          </div>
                          <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg">
                             <p className="text-[8px] font-black text-white/90 uppercase tracking-tight">AI Confidence: {(issue.ml_matching_confidence * 100 || 89).toFixed(1)}%</p>
                          </div>
                       </div>
                       <CardContent className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="font-extrabold text-sm text-slate-900 leading-tight mb-2 uppercase line-clamp-1">{issue.title}</h4>
                            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                               <MapIcon className="h-3 w-3" />
                               {issue.address || "Sector 12 Main"}
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            onClick={() => navigate(`/issues/${issue.id}`)}
                            className="w-full justify-between h-8 mt-4 hover:bg-slate-50 border border-slate-100 rounded-lg group/btn"
                          >
                             <span className="text-[10px] font-black text-slate-900 uppercase">Dispatch Intel</span>
                             <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                          </Button>
                       </CardContent>
                    </Card>
                  </motion.div>
                ))}
             </div>
          </section>
        </div>
      </div>
    </div>
  );
}
