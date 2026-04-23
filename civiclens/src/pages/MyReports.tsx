import * as React from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  Navigation,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export function MyReports() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issues, setIssues] = React.useState<any[]>([]);
  const [search, setSearch] = React.useState('');
  const [filter, setFilter] = React.useState('all');
  const [loading, setLoading] = React.useState(true);

  const fetchIssues = React.useCallback(() => {
    api.get('/issues?scope=mine')
      .then(res => setIssues(res.data.issues || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchIssues();
    const interval = setInterval(fetchIssues, 10000);
    return () => clearInterval(interval);
  }, [fetchIssues]);

  const filteredIssues = issues.filter(i => {
    const matchesSearch = i.title.toLowerCase().includes(search.toLowerCase()) || 
                          i.address.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || i.status.toLowerCase() === filter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  if (!user) return null;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 flex items-center justify-between px-8 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="text-slate-500">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-slate-900">My Tactical Reports</h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-blue-600 font-bold uppercase tracking-widest text-[10px]">
            {issues.length} Total Reports
          </Badge>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Controls */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search by title or address..." 
                className="pl-10 bg-white border-slate-200 rounded-xl"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1">
              {['all', 'Pending', 'In Progress', 'Resolved'].map((f) => (
                <Button
                  key={f}
                  variant={filter === f ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-full text-xs font-bold px-4 h-9",
                    filter === f ? "bg-[#002B5B] shadow-lg shadow-blue-100" : "bg-white border-slate-200 text-slate-600"
                  )}
                >
                  {f === 'all' ? 'All Issues' : f}
                </Button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="space-y-4 pt-4">
            {loading ? (
              <div className="text-center py-20 text-slate-400 animate-pulse font-bold uppercase tracking-widest text-xs">Syncing with Central Command...</div>
            ) : filteredIssues.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-900">No Reports Found</h3>
                <p className="text-sm text-slate-500">Try adjusting your filters or report a new issue.</p>
              </div>
            ) : (
              filteredIssues.map((issue, idx) => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card 
                    className="border-none shadow-sm hover:shadow-md transition-all cursor-pointer bg-white group"
                    onClick={() => navigate(`/issues/${issue.id}`)}
                  >
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        {/* Image */}
                        <div className="md:col-span-2">
                          <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-50">
                            <img 
                              src={issue.image_path ? `http://localhost:5001/uploads/${issue.image_path}` : 'https://picsum.photos/seed/pothole/400/400'} 
                              alt={issue.title} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                              referrerPolicy="no-referrer" 
                            />
                          </div>
                        </div>

                        {/* Details */}
                        <div className="md:col-span-6 space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className={cn(
                              "text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 border-none",
                              issue.status === 'Resolved' ? "bg-green-100 text-green-700" : 
                              issue.status === 'In Progress' ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"
                            )}>
                              {issue.status}
                            </Badge>
                            {issue.assigned_leader_id && (
                              <Badge className="bg-purple-100 text-purple-700 border-none text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 flex items-center gap-1">
                                <Users className="h-2.5 w-2.5" />
                                Team Dispatched
                              </Badge>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">{issue.title}</h3>
                          <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <span className="flex items-center gap-1">
                              <Navigation className="h-3 w-3" />
                              {issue.address}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(issue.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="md:col-span-3 flex items-center justify-end gap-8">
                          <div className="text-center">
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Upvotes</p>
                            <p className="text-lg font-bold text-slate-900">{issue.upvote_count || 1}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Severity</p>
                            <p className="text-lg font-bold text-blue-600">{issue.ml_severity_score || 0}</p>
                          </div>
                        </div>

                        {/* Action */}
                        <div className="md:col-span-1 flex justify-end">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                            <ChevronRight className="h-5 w-5" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
