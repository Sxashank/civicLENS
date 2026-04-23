import * as React from 'react';
import { 
  Archive as ArchiveIcon, 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  FileText, 
  Download, 
  MoreHorizontal,
  History,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

export function Archive() {
  const [issues, setIssues] = React.useState<any[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
    api.get('/issues').then(res => setIssues(res.data.issues || [])).catch(console.error);
  }, []);

  const resolvedIssues = issues.filter(i => 
    i.status === 'Resolved' && 
    (i.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     i.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Tactical Archive</h1>
          <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">
            Historical Records
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search archived reports..." 
              className="pl-10 h-9 w-64 bg-slate-50 border-slate-200 rounded-lg text-xs" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export Archive
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Archive Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Total Resolved', value: issues.filter(i => i.status === 'Resolved').length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Avg. Resolution Time', value: '4.2 Days', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Total Records', value: issues.length, icon: History, color: 'text-purple-600', bg: 'bg-purple-50' },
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

          {/* Archive List */}
          <Card className="border-slate-100 shadow-sm rounded-3xl overflow-hidden">
            <CardHeader className="px-8 py-6 border-b border-slate-50">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold">Historical Records</CardTitle>
                  <CardDescription>Comprehensive log of all resolved and closed tactical reports.</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="h-9 text-[10px] font-bold uppercase tracking-widest">Year: 2023</Button>
                  <Button variant="outline" size="sm" className="h-9 text-[10px] font-bold uppercase tracking-widest">Sector: All</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Report ID</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Title</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Category</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Resolved Date</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Location</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resolvedIssues.map((issue) => (
                    <tr key={issue.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 text-xs font-bold text-slate-900">#{issue.id}</td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          </div>
                          <span className="text-xs font-bold text-slate-900">{issue.title}</span>
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-slate-100">{issue.category}</Badge>
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {new Date(issue.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-8 py-4 text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3" />
                          {issue.address}
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                          <FileText className="h-4 w-4" />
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
