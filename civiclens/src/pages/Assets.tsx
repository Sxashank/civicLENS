import * as React from 'react';
import { 
  Truck, 
  Zap, 
  Droplets, 
  Shield, 
  Activity, 
  AlertTriangle, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Settings,
  Wrench,
  Battery,
  MapPin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

import api from '@/lib/api';

export function Assets() {
  const [assets, setAssets] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.get('/assets')
      .then(res => setAssets(res.data))
      .catch(err => console.error('Failed to fetch assets', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500 font-bold uppercase tracking-widest">Loading Tactical Assets Intelligence...</div>;

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Municipal Assets</h1>
          <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">
            Total: {assets.length} Units
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button size="sm" className="bg-[#002B5B] hover:bg-[#001F42] gap-2">
            <Plus className="h-4 w-4" />
            Register Asset
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Asset Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: 'Operational', value: assets.filter(a => a.status === 'Operational').length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Maintenance', value: assets.filter(a => a.status === 'Maintenance').length, icon: Wrench, color: 'text-orange-600', bg: 'bg-orange-50' },
              { label: 'Critical Failure', value: assets.filter(a => a.status === 'Critical').length, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
              { label: 'Fleet Health', value: assets.length ? Math.round(assets.reduce((acc, a) => acc + a.health, 0) / assets.length) + '%' : '0%', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
            ].map((stat, idx) => (
              <Card key={idx} className="border-none shadow-sm">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.bg)}>
                    <stat.icon className={cn("h-6 w-6", stat.color)} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Asset Inventory Table */}
          <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden">
            <CardHeader className="px-8 py-6 border-b border-slate-50">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-bold">Asset Inventory</CardTitle>
                  <CardDescription>Real-time health and status of municipal hardware.</CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input placeholder="Search by ID or Name..." className="pl-10 h-10 w-full md:w-80 rounded-xl border-slate-200" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Asset ID</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Name</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Type</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Health</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Location</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => (
                    <tr key={asset.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 text-xs font-bold text-slate-900">{asset.id}</td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                            {asset.type === 'Vehicle' && <Truck className="h-4 w-4 text-slate-500" />}
                            {asset.type === 'Machinery' && <Wrench className="h-4 w-4 text-slate-500" />}
                            {asset.type === 'Infrastructure' && <Zap className="h-4 w-4 text-slate-500" />}
                            {asset.type === 'Hardware' && <Battery className="h-4 w-4 text-slate-500" />}
                          </div>
                          <span className="text-xs font-bold text-slate-900">{asset.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-4 text-xs text-slate-500">{asset.type}</td>
                      <td className="px-8 py-4">
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-[8px] font-bold uppercase tracking-widest px-2 py-0.5",
                            asset.status === 'Operational' ? "bg-green-50 text-green-700 border-green-100" :
                            asset.status === 'Maintenance' ? "bg-orange-50 text-orange-700 border-orange-100" :
                            "bg-red-50 text-red-700 border-red-100"
                          )}
                        >
                          {asset.status}
                        </Badge>
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                "h-full",
                                asset.health > 80 ? "bg-green-500" : asset.health > 50 ? "bg-orange-500" : "bg-red-500"
                              )} 
                              style={{ width: `${asset.health}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-600">{asset.health}%</span>
                        </div>
                      </td>
                      <td className="px-8 py-4 text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3" />
                          {asset.location}
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Helper for missing icon
function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}
