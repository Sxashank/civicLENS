import * as React from 'react';
import { 
  Navigation, 
  MapPin, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Users, 
  Briefcase, 
  ArrowRight, 
  Search, 
  Filter, 
  Zap,
  Shield,
  Phone,
  Radio,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { CivicMap } from '@/components/CivicMap';

export function Dispatch() {
  const navigate = useNavigate();
  const [issues, setIssues] = React.useState<any[]>([]);
  const [workers, setWorkers] = React.useState<any[]>([]);
  const [clusters, setClusters] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchData = async () => {
    try {
      const [issuesRes, workersRes, clustersRes] = await Promise.all([
        api.get('/issues'),
        api.get('/workforce'),
        api.get('/issues/clusters')
      ]);
      setIssues(issuesRes.data.issues || []);
      setWorkers(workersRes.data || []);
      setClusters(clustersRes.data || []);
    } catch (err) {
      console.error('Failed to fetch dispatch data');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleAutoAssign = async (issueId: string) => {
    console.log('[Frontend] Triggering Auto-Assign for Issue:', issueId);
    try {
      const res = await api.post(`/workforce/auto-assign/${issueId}`);
      console.log('[Frontend] Auto-Assign Response:', res.data);
      toast.success(res.data.reasoning || 'Auto assigned successfully!');
      fetchData(); // refresh data
    } catch (err: any) {
      console.error('[Frontend] Auto-Assign Error:', err);
      toast.error(err.response?.data?.error || 'Failed to auto-assign worker');
    }
  };

  const activeUnits = workers.filter(w => w.available);
  const pendingIssues = issues.filter(i => ['Pending', 'Auto-Verified'].includes(i.status));

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Tactical Dispatch</h1>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 gap-1.5 py-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
            Live Operations
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Search units or sectors..." className="pl-10 h-9 w-64 bg-slate-50 border-slate-200 rounded-lg text-xs" />
          </div>
          <Button size="sm" className="bg-[#002B5B] hover:bg-[#001F42] gap-2">
            <Radio className="h-4 w-4" />
            Broadcast Alert
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Pending Issues */}
        <aside className="w-96 border-r border-slate-200 bg-white flex flex-col shrink-0">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center justify-between">
              Pending Dispatch
              <Badge className="bg-orange-500 text-white border-none text-[10px]">{pendingIssues.length}</Badge>
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <CivicMap issues={pendingIssues.map(i => ({ ...i, location: { lat: i.lat, lng: i.lng } })) as any} clusters={clusters || []} />
            {pendingIssues.map((issue) => (
              <Card key={issue.id} className="border-slate-100 hover:border-blue-200 transition-colors cursor-pointer group">
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="text-[8px] font-bold uppercase tracking-tighter border-slate-100">
                      {issue.category}
                    </Badge>
                    <span className="text-[9px] font-bold text-slate-400">{new Date(issue.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{issue.title}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <MapPin className="h-3 w-3" />
                    {issue.address}
                  </div>
                  <div className="pt-2 flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 h-8 text-[10px] font-bold uppercase tracking-widest border-slate-100">Details</Button>
                    <Button size="sm" onClick={() => handleAutoAssign(issue.id)} className="flex-1 h-8 text-[10px] font-bold uppercase tracking-widest bg-blue-600 hover:bg-blue-700 gap-1"><Zap className="h-3 w-3" /> Auto-Assign</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </aside>

        {/* Main Content: Map & Unit Status */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 relative">
            <CivicMap 
              issues={issues} 
              clusters={clusters} 
              onMarkerClick={(id) => navigate(`/issues/${id}`)}
              center={[40.7128, -74.0060]} 
              zoom={12}
            />
          </div>

          {/* Bottom Panel: Unit Roster */}
          <div className="h-80 bg-white border-t border-slate-200 flex flex-col shrink-0">
            <div className="px-8 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Active Field Units</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-widest">Filter</Button>
                <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-widest">Export Log</Button>
              </div>
            </div>
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-50">
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Unit ID</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Lead Officer</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Trade Type</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Current Task</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Sector</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Load</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeUnits.map((unit) => (
                    <tr key={unit.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 text-xs font-bold text-slate-900">#{unit.id}</td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>{unit.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-bold text-slate-900">{unit.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-widest bg-blue-50 text-blue-700">{unit.trade_type}</Badge>
                      </td>
                      <td className="px-8 py-4 text-xs text-slate-600 truncate max-w-[150px]">{unit.specialization || 'Patrol / Response'}</td>
                      <td className="px-8 py-4 text-xs text-slate-600">{unit.zone || 'Sector 04'}</td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                "h-full transition-all duration-500",
                                unit.current_workload > 3 ? "bg-red-500" : "bg-blue-600"
                              )} 
                              style={{ width: `${Math.min((unit.current_workload || 0) * 20, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-[9px] font-bold text-slate-500">{unit.current_workload || 0} Task</span>
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                            <Phone className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
