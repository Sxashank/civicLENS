import * as React from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Map as MapIcon, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Shield, 
  MessageSquare,
  Search,
  Filter,
  ArrowRight,
  Bell,
  User,
  Navigation,
  Zap,
  ChevronRight,
  FileSignature,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MOCK_CLUSTERS } from '@/mockData';
import { CivicMap } from '@/components/CivicMap';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export function CitizenDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [issues, setIssues] = React.useState<any[]>([]);
  const [stats, setStats] = React.useState<any>({ total: 0, resolved: 0 });
  const [petitions, setPetitions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchIssues = React.useCallback(async () => {
    try {
      setLoading(true);
      const [issuesRes, statsRes, petitionsRes] = await Promise.all([
        api.get('/issues?limit=100'),
        api.get('/issues/stats/summary'),
        api.get('/petitions')
      ]);
      setIssues(issuesRes.data.issues || []);
      setStats(statsRes.data);
      setPetitions(petitionsRes.data.petitions || []);
      console.log('[CitizenDashboard] Issues fetched:', issuesRes.data.issues?.length);
    } catch (err) {
      console.error('[CitizenDashboard] Fetch error:', err);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchIssues();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchIssues, 10000);
    return () => clearInterval(interval);
  }, [fetchIssues]);

  // Refresh if user just submitted a report
  React.useEffect(() => {
    const state = location.state as any;
    if (state?.reportSubmitted) {
      console.log('[CitizenDashboard] New report submitted, refreshing...');
      fetchIssues();
      // Clear the state to avoid re-fetching on every render
      navigate('/dashboard', { replace: true, state: {} });
    }
  }, [location.state, navigate, fetchIssues]);

  if (!user) return null;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      {/* Top Header Bar */}
      <header className="h-16 border-b border-slate-100 flex items-center justify-between px-8 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Citizen Command</h1>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 gap-1.5 py-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
            Sector 12 Active
          </Badge>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2 mr-4">
            <Avatar className="h-8 w-8 border-2 border-white">
              <AvatarFallback>+5</AvatarFallback>
            </Avatar>
            <Avatar className="h-8 w-8 border-2 border-white">
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </div>
          <Button variant="ghost" size="icon" className="text-slate-500 relative" onClick={() => toast('No new notifications', { icon: '🔔' })}>
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </Button>
          <div className="h-8 w-px bg-slate-100 mx-2"></div>
          <Avatar className="h-8 w-8 border border-slate-200">
            <AvatarImage src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
            <AvatarFallback>{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-[1600px] mx-auto space-y-8">
          {/* Welcome Section */}
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Namaste, {user?.name?.split(' ')[0]}</h2>
              <p className="text-slate-500 mt-1">Your local area intelligence and municipal participation hub.</p>
            </div>
            <Button 
              className="h-12 px-6 rounded-xl bg-[#002B5B] hover:bg-[#001F42] text-white font-bold gap-2 shadow-xl shadow-blue-100"
              onClick={() => navigate('/report')}
            >
              <Plus className="h-5 w-5" />
              Report New Issue
            </Button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="border-none shadow-sm bg-blue-50">
              <CardHeader className="pb-2">
                <CardDescription className="text-[10px] font-bold uppercase tracking-wider text-blue-600">My Reports</CardDescription>
                <CardTitle className="text-3xl font-bold">{issues.length < 10 ? `0${issues.length}` : issues.length}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600">
                  <CheckCircle2 className="h-3 w-3" />
                  {issues.filter(i => i.status === 'Resolved').length} Resolved
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-slate-50">
              <CardHeader className="pb-2">
                <CardDescription className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Trust Score</CardDescription>
                <CardTitle className="text-3xl font-bold">{user?.trust_points || 0}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 text-[10px] font-bold text-green-600">
                  <TrendingUp className="h-3 w-3" />
                  Top 5% in Sector 12
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-slate-50">
              <CardHeader className="pb-2">
                <CardDescription className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Nearby Issues</CardDescription>
                <CardTitle className="text-3xl font-bold">14</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 text-[10px] font-bold text-orange-600">
                  <AlertCircle className="h-3 w-3" />
                  3 require confirmation
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-slate-900 text-white">
              <CardHeader className="pb-2">
                <CardDescription className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Community Badges</CardDescription>
                <CardTitle className="text-3xl font-bold">12</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-[10px] font-bold">🛡️</div>
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-[10px] font-bold">🌱</div>
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-[10px] font-bold">⚡</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Map Section */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Navigation className="h-5 w-5 text-blue-600" />
                  Live Vicinity Map
                </h3>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-[10px]">Sector 12</Badge>
                </div>
              </div>
              <div className="relative h-[500px] rounded-2xl overflow-hidden border border-slate-100 shadow-lg">
                <CivicMap issues={issues} clusters={MOCK_CLUSTERS} onMarkerClick={(id) => navigate(`/issues/${id}`)} />
                <div className="absolute bottom-6 left-6 p-4 bg-white/90 backdrop-blur-md rounded-xl border border-white/20 shadow-xl z-10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Zap className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase">AI Prediction</p>
                      <p className="text-xs font-bold text-slate-900">Heavy rain expected in 2h</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* My Recent Reports */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg">My Recent Reports</h3>
                <Button variant="ghost" size="sm" className="text-xs text-blue-600 font-bold" onClick={() => navigate('/my-reports')}>View All</Button>
              </div>

              <div className="space-y-4">
                {issues.filter((i: any) => i.reporter_id === user?.id).slice(0, 3).map((issue: any, idx: number) => (
                  <motion.div
                    key={issue.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card 
                      className="border-none shadow-sm bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group"
                      onClick={() => navigate(`/issues/${issue.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                            <img src={issue.image_path ? `http://localhost:5001/uploads/${issue.image_path}` : 'https://picsum.photos/seed/pothole/800/600'} alt={issue.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-bold text-sm truncate">{issue.title}</h4>
                              <Badge className={cn(
                                "text-[8px] px-1.5 py-0 h-4 uppercase font-bold",
                                issue.status === 'Resolved' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                              )}>
                                {issue.status}
                              </Badge>
                              {issue.assigned_leader_id && (
                                <Badge className="bg-purple-100 text-purple-700 border-none text-[8px] px-1.5 py-0 h-4 uppercase font-bold flex items-center gap-0.5">
                                  <Users className="h-2 w-2" />
                                  Sent
                                </Badge>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 font-medium truncate">{issue.address}</p>
                            
                            <div className="mt-3 flex items-center justify-between">
                              <div className="flex items-center gap-2 text-[10px] text-slate-600">
                                <Clock className="h-3 w-3" />
                                <span>Updated 2h ago</span>
                              </div>
                              <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600 group-hover:translate-x-1 transition-transform">
                                Details
                                <ChevronRight className="h-3 w-3" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Community Feed Preview */}
              <div className="pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">Active Petitions</h3>
                  <Button variant="ghost" size="sm" className="text-xs text-blue-600 font-bold" onClick={() => navigate('/petitions')}>View All</Button>
                </div>
                <div className="space-y-4">
                {petitions.slice(0, 1).map((petition) => (
                  <Card 
                    key={petition.id} 
                    className="border-none shadow-sm bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
                    onClick={() => navigate(`/petitions/${petition.id}`)}
                  >
                    <CardContent className="p-4">
                      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none text-[8px] font-bold uppercase mb-2 px-2 py-0.5">
                        {petition.signatures} / {petition.goal} Signatures
                      </Badge>
                      <h4 className="font-bold text-sm text-slate-900 leading-tight">
                        {petition.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-2 line-clamp-2">{petition.description || petition.title}</p>
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between text-[8px] font-bold text-slate-500 uppercase">
                          <span>Progress</span>
                          <span>{petition.signatures}/{petition.goal}</span>
                        </div>
                        <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-orange-500" style={{ width: `${(petition.signatures / petition.goal) * 100}%` }}></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              </div>

              <div className="pt-4">
                <h3 className="font-bold text-lg mb-4">Community Feed</h3>
                <Card className="border-slate-100 shadow-sm bg-white p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>AK</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-900">Anil K. <span className="font-normal text-slate-500">reported a leak</span></p>
                      <p className="text-[10px] text-slate-500 mt-0.5">"Water pipe burst near Sector 12 park. Wasting a lot of water."</p>
                      <div className="mt-3 flex gap-2">
                        <Button onClick={() => toast.success('Verification recorded. Trust points pending.')} variant="outline" size="sm" className="h-7 text-[10px] font-bold rounded-lg border-slate-200">Confirm Issue</Button>
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] font-bold rounded-lg text-slate-500">
                          <MessageSquare className="h-3 w-3 mr-1" />
                          12
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
