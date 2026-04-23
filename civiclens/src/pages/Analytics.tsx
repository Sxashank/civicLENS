import * as React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Calendar, 
  Download, 
  Filter, 
  Zap, 
  Shield, 
  AlertTriangle, 
  CheckCircle2,
  Activity,
  Globe,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { cn } from '@/lib/utils';

const DATA = [
  { name: 'Mon', reports: 40, resolved: 24 },
  { name: 'Tue', reports: 30, resolved: 13 },
  { name: 'Wed', reports: 20, resolved: 98 },
  { name: 'Thu', reports: 27, resolved: 39 },
  { name: 'Fri', reports: 18, resolved: 48 },
  { name: 'Sat', reports: 23, resolved: 38 },
  { name: 'Sun', reports: 34, resolved: 43 },
];

const CATEGORY_DATA = [
  { name: 'Infrastructure', value: 400, color: '#3b82f6' },
  { name: 'Sanitation', value: 300, color: '#10b981' },
  { name: 'Power', value: 300, color: '#f59e0b' },
  { name: 'Safety', value: 200, color: '#ef4444' },
];

import api from '@/lib/api';

export function Analytics() {
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.get('/analytics/summary')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) return <div className="flex h-screen items-center justify-center">Loading Analytics Intelligence...</div>;

  const statsList = [
    { label: 'Total Reports', value: data.total.toLocaleString(), trend: '+12%', up: true, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Resolution Rate', value: ((data.resolved / (data.total || 1)) * 100).toFixed(1) + '%', trend: '+2.4%', up: true, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Active Tasks', value: data.active, trend: '-5m', up: true, icon: Zap, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Critical Alerts', value: data.critical, trend: '+4', up: false, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
  ];
  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Tactical Analytics</h1>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">
            Intelligence Report
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="h-4 w-4" />
            Last 7 Days
          </Button>
          <Button 
            size="sm" 
            onClick={() => window.print()} 
            className="bg-[#002B5B] hover:bg-[#001F42] gap-2 print:hidden"
          >
            <Download className="h-4 w-4" />
            Generate PDF
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Key Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {statsList.map((stat, idx) => (
              <Card key={idx} className="border-none shadow-sm">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.bg)}>
                      <stat.icon className={cn("h-5 w-5", stat.color)} />
                    </div>
                    <div className={cn("flex items-center gap-1 text-[10px] font-bold", stat.up ? "text-green-600" : "text-red-600")}>
                      {stat.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                      {stat.trend}
                    </div>
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Report Trends */}
            <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Report Trends</CardTitle>
                <CardDescription>Daily volume of reported vs. resolved issues.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.trend}>
                      <defs>
                        <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff' }}
                        itemStyle={{ fontSize: '12px' }}
                      />
                      <Area type="monotone" dataKey="reports" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorReports)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Category Distribution */}
            <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Category Distribution</CardTitle>
                <CardDescription>Breakdown of issues by municipal sector.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.categories} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} width={80} />
                      <Tooltip 
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff' }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                        {data.categories.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sector Performance */}
          <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden">
            <CardHeader className="px-8 py-6 border-b border-slate-50">
              <CardTitle className="text-lg font-bold">Sector Performance Matrix</CardTitle>
              <CardDescription>Efficiency metrics across different city districts.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Sector</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Active Issues</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Resolution Rate</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Avg. Response</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Citizen Trust</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.sectors || [
                    { name: 'City Center', active: 0, rate: '100%', time: '10m', trust: 90 },
                    { name: 'North District', active: 0, rate: '100%', time: '10m', trust: 90 }
                  ]).map((sector: any, idx: number) => (
                    <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 text-xs font-bold text-slate-900">{sector.name}</td>
                      <td className="px-8 py-4 text-xs text-slate-600">{sector.active}</td>
                      <td className="px-8 py-4">
                        <Badge variant="secondary" className="bg-green-50 text-green-700 text-[10px] font-bold">{sector.rate}</Badge>
                      </td>
                      <td className="px-8 py-4 text-xs text-slate-600">{sector.time}</td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600" style={{ width: `${sector.trust}%` }}></div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-600">{sector.trust}</span>
                        </div>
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
