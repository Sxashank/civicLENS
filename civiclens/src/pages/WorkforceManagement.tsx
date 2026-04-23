import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  User, 
  MapPin, 
  Star, 
  Clock, 
  Shield, 
  Briefcase, 
  Filter, 
  Search,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Calendar,
  Navigation,
  Zap,
  MoreHorizontal,
  ArrowUpRight,
  Download,
  Activity,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MOCK_ISSUES } from '@/mockData';
import { Worker } from '@/types';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export function WorkforceManagement() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedWorker, setSelectedWorker] = React.useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = React.useState(false);
  const [workers, setWorkers] = React.useState<any[]>([]);

  React.useEffect(() => {
    api.get('/workforce').then(res => setWorkers(res.data)).catch(console.error);
  }, []);

  const filteredWorkers = workers.filter(worker => 
    worker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (worker.trade_type && worker.trade_type.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleViewDetails = (worker: any) => {
    setSelectedWorker(worker);
    setIsDetailsOpen(true);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      {/* Top Header Bar */}
      <header className="h-16 border-b border-slate-100 flex items-center justify-between px-8 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Dispatch & Workforce Control</h1>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1.5 py-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            System Operational
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => toast.success('Exporting workforce analytics...')} variant="outline" size="sm" className="gap-2 rounded-lg border-slate-200 text-xs font-bold">
            <Download className="h-3.5 w-3.5" />
            Export Data
          </Button>
          <Button onClick={() => toast.success('Initializing manual dispatch sequence...')} size="sm" className="gap-2 rounded-lg bg-[#002B5B] hover:bg-[#001F42] text-xs font-bold">
            <Plus className="h-3.5 w-3.5" />
            New Dispatch
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-[1600px] mx-auto space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Critical SLAs & Escalation */}
            <div className="space-y-8">
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-lg flex items-center gap-2">
                    Critical SLAs
                    <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center">
                      <Clock className="h-3 w-3 text-red-600" />
                    </div>
                  </h2>
                </div>
                <div className="space-y-4">
                  <Card className="border-l-4 border-l-red-500 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="text-[8px] font-bold text-red-600 border-red-100 uppercase">Urgent Intervention</Badge>
                        <span className="text-xs font-mono font-bold text-red-600">00:14:22</span>
                      </div>
                      <h4 className="font-bold text-sm">Main Line Pressure Drop</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Sector 4, Zone B. Reported 45m ago.</p>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex -space-x-2">
                          <Avatar className="h-6 w-6 border-2 border-white">
                            <AvatarFallback>JD</AvatarFallback>
                          </Avatar>
                          <Avatar className="h-6 w-6 border-2 border-white">
                            <AvatarFallback>MK</AvatarFallback>
                          </Avatar>
                        </div>
                        <Button onClick={() => toast.success('Recalculating workload for reassignment...')} variant="ghost" size="sm" className="text-[10px] font-bold text-blue-600 uppercase">Reassign</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-blue-500 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="text-[8px] font-bold text-blue-600 border-blue-100 uppercase">Routine Maintenance</Badge>
                        <span className="text-xs font-mono font-bold text-blue-600">04:55:01</span>
                      </div>
                      <h4 className="font-bold text-sm">Grid Node 12-F Signal Weak</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Telecommunications hub. Preventive.</p>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="font-bold text-lg mb-4">Escalation Matrix</h2>
                <Card className="bg-slate-900 text-white border-none shadow-xl">
                  <CardContent className="p-6 space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold">L1</div>
                        <div className="flex-1">
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500" style={{ width: '85%' }}></div>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">Field Team</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold">L2</div>
                        <div className="flex-1">
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500" style={{ width: '45%' }}></div>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">Area Manager</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold">L3</div>
                        <div className="flex-1">
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-red-500" style={{ width: '15%' }}></div>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">HQ Command</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            </div>

            {/* Middle & Right Column: Worker Roster */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-lg">Worker Roster</h2>
                  <p className="text-xs text-slate-500">Live availability of certified trade personnel</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-slate-200">
                    <Filter className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-slate-200">
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <Card className="border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Field Unit</th>
                      <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Expertise</th>
                      <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Exp / Rate</th>
                      <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status / Load</th>
                      <th className="text-right py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Intelligence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredWorkers.map((worker) => (
                      <tr key={worker.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-slate-200 shadow-sm">
                              <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-bold text-slate-900 text-sm">{worker.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono tracking-tighter">WRK-{worker.id_card_num?.split('-')[1] || '000'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-[#002B5B]">{worker.trade_type}</span>
                            <span className="text-[10px] text-slate-400 italic font-medium">{worker.specialization || 'Generalist'}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-700">{worker.experience_years} Years</span>
                            <div className="flex items-center gap-1 mt-0.5">
                              <Star className="h-2.5 w-2.5 fill-yellow-400 text-yellow-400" />
                              <span className="text-[10px] font-bold text-slate-500">{(worker.success_rate * 100).toFixed(0)}% SR</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-col gap-1.5">
                            <Badge variant="outline" className={cn(
                              "text-[8px] px-1.5 py-0 h-4 w-fit font-bold uppercase",
                              !worker.available ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-green-50 text-green-600 border-green-100"
                            )}>
                              {worker.available ? "Available" : "On-Site"}
                            </Badge>
                            <div className="flex items-center gap-2">
                               <div className="h-1 w-16 bg-slate-100 rounded-full overflow-hidden">
                                 <div className="h-full bg-blue-500" style={{ width: `${(worker.current_workload / 3) * 100}%` }}></div>
                               </div>
                               <span className="text-[9px] font-bold text-slate-400">{worker.current_workload} Active</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 rounded-lg border-blue-100 text-blue-600 font-bold text-[10px] uppercase hover:bg-blue-50"
                            onClick={() => handleViewDetails(worker)}
                          >
                            Analyze
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>

              {/* Map Preview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="overflow-hidden border-slate-100 shadow-sm group cursor-pointer">
                  <div className="h-32 bg-slate-200 relative">
                    <img src="https://picsum.photos/seed/map1/400/200" alt="Map" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
                    <div className="absolute bottom-3 left-4">
                      <p className="text-xs font-bold text-white">Northern Quadrant</p>
                      <p className="text-[10px] text-slate-200">12 Pending Verifications</p>
                    </div>
                  </div>
                  <CardContent className="p-3 flex justify-between items-center">
                    <Button variant="ghost" size="sm" className="text-[10px] font-bold text-blue-600 uppercase h-auto p-0">Open Satellite View</Button>
                    <ArrowUpRight className="h-3 w-3 text-slate-400" />
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-slate-100 shadow-sm group cursor-pointer">
                  <div className="h-32 bg-slate-200 relative">
                    <img src="https://picsum.photos/seed/map2/400/200" alt="Map" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
                    <div className="absolute bottom-3 left-4">
                      <p className="text-xs font-bold text-white">Industrial Sector</p>
                      <p className="text-[10px] text-slate-200">4 High-Priority Tasks</p>
                    </div>
                  </div>
                  <CardContent className="p-3 flex justify-between items-center">
                    <Button variant="ghost" size="sm" className="text-[10px] font-bold text-blue-600 uppercase h-auto p-0">Open Node Explorer</Button>
                    <ArrowUpRight className="h-3 w-3 text-slate-400" />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Worker Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{selectedWorker?.name.charAt(0)}</AvatarFallback>
              </Avatar>
              {selectedWorker?.name} - Workforce Profile
            </DialogTitle>
            <DialogDescription>
              Detailed performance metrics and current field status.
            </DialogDescription>
          </DialogHeader>

          {selectedWorker && (
            <Tabs defaultValue="task" className="mt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="task">Current Task</TabsTrigger>
                <TabsTrigger value="route">Assigned Route</TabsTrigger>
                <TabsTrigger value="history">Performance History</TabsTrigger>
              </TabsList>

              <TabsContent value="task" className="space-y-4 pt-4">
                {selectedWorker.currentTask ? (
                  <Card className="border-slate-100">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-md">{selectedWorker.currentTask.title}</CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <MapPin className="h-3 w-3" />
                            {selectedWorker.currentTask.location}
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className="capitalize bg-blue-50 text-blue-700 border-blue-100">
                          {selectedWorker.currentTask.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        Started 2 hours ago
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-orange-50 border border-orange-100">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-3.5 w-3.5 text-orange-600" />
                          <span className="text-[10px] font-bold text-orange-800 uppercase tracking-wider">SLA Deadline</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-orange-700">
                          {new Date(selectedWorker.currentTask.slaDeadline).toLocaleString()}
                        </span>
                      </div>
                      <Button variant="link" className="px-0 h-auto text-blue-600 font-bold text-xs">
                        View Full Issue Details
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <Activity className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-500">No active task assigned.</p>
                    <Button className="mt-4 bg-[#002B5B] hover:bg-[#001F42]">Assign Immediate Task</Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="route" className="space-y-4 pt-4">
                {selectedWorker.assignedRoute ? (
                  <div className="space-y-4">
                    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl">
                      <div className="flex items-center justify-between mb-6">
                        <h4 className="text-sm font-bold flex items-center gap-2">
                          <Navigation className="h-4 w-4 text-blue-400" />
                          Optimized Field Route
                        </h4>
                        <Badge variant="outline" className="text-blue-400 border-blue-400/20 font-mono">
                          ETA: {selectedWorker.assignedRoute.estimatedCompletion}
                        </Badge>
                      </div>
                      <div className="space-y-6 relative">
                        <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-800"></div>
                        {selectedWorker.assignedRoute.stops.map((stop, index) => (
                          <div key={index} className="flex items-center gap-4 relative z-10">
                            <div className={cn(
                              "h-4 w-4 rounded-full border-2 border-slate-900 flex items-center justify-center text-[8px] font-bold",
                              index === 0 ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-400"
                            )}>
                              {index + 1}
                            </div>
                            <span className={cn("text-xs", index === 0 ? "text-white font-bold" : "text-slate-400")}>{stop}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Button className="w-full h-11 rounded-xl bg-slate-100 text-slate-900 hover:bg-slate-200 border-none font-bold">Recalculate Route</Button>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-sm text-slate-500">No route assigned for the current shift.</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-4 pt-4">
                <div className="space-y-3">
                  {(selectedWorker?.performanceHistory || []).map((entry: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                          <Calendar className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{entry.date}</p>
                          <p className="text-[10px] text-slate-500 font-medium">
                            {entry.tasksCompleted} Tasks Resolved
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-xs font-bold text-yellow-600">
                          <Star className="h-3 w-3 fill-current" />
                          {entry.rating}
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono">
                          Avg: {entry.avgResolutionTime}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall Performance</p>
                    <p className="text-xl font-bold text-blue-600">Exceeds Expectations</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-2xl">
                    <TrendingUp className="h-6 w-6 text-green-500" />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
