import * as React from 'react';
import { 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  Search, 
  Filter, 
  Globe, 
  ChevronRight, 
  ExternalLink,
  Users,
  Shield,
  Zap,
  Droplets,
  Truck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const DEPARTMENTS = [
  { 
    id: 'DPW', 
    name: 'Public Works', 
    lead: 'Comm. Rajesh Kumar', 
    phone: '+91 11 2345 6789', 
    email: 'dpw@city.gov', 
    location: 'Municipal Tower, Floor 4',
    icon: Truck,
    color: 'bg-blue-50 text-blue-600'
  },
  { 
    id: 'DHS', 
    name: 'Health & Safety', 
    lead: 'Dr. Anita Sharma', 
    phone: '+91 11 2345 6790', 
    email: 'health@city.gov', 
    location: 'Civic Center, Block B',
    icon: Shield,
    color: 'bg-green-50 text-green-600'
  },
  { 
    id: 'DPE', 
    name: 'Power & Energy', 
    lead: 'Eng. Vikram Singh', 
    phone: '+91 11 2345 6791', 
    email: 'energy@city.gov', 
    location: 'Grid Control Station',
    icon: Zap,
    color: 'bg-yellow-50 text-yellow-600'
  },
  { 
    id: 'DWS', 
    name: 'Water & Sanitation', 
    lead: 'Comm. Meera Reddy', 
    phone: '+91 11 2345 6792', 
    email: 'water@city.gov', 
    location: 'Water Works Complex',
    icon: Droplets,
    color: 'bg-cyan-50 text-cyan-600'
  },
];

export function Directory() {
  const [searchQuery, setSearchQuery] = React.useState('');
  
  const filteredDepartments = DEPARTMENTS.filter(dept => 
    dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.lead.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Municipal Directory</h1>
          <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">
            Official Contacts
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search departments or officials..." 
              className="pl-10 h-9 w-64 bg-slate-50 border-slate-200 rounded-lg text-xs" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Emergency Contacts */}
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Emergency Response Units</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'City Emergency', number: '101', sub: 'Fire & Rescue', color: 'bg-red-600' },
                { label: 'Police Dispatch', number: '100', sub: 'Law Enforcement', color: 'bg-blue-600' },
                { label: 'Medical Tactical', number: '102', sub: 'Ambulance & Trauma', color: 'bg-green-600' },
              ].map((item, idx) => (
                <Card key={idx} className={cn("border-none shadow-xl text-white overflow-hidden relative group cursor-pointer", item.color)}>
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                    <Phone className="h-24 w-24" />
                  </div>
                  <CardContent className="p-8 relative z-10">
                    <p className="text-xs font-bold uppercase tracking-widest opacity-80">{item.label}</p>
                    <p className="text-5xl font-black mt-2">{item.number}</p>
                    <p className="text-xs font-medium mt-4 opacity-80">{item.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Department Directory */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Departmental Directory</h2>
              <Button variant="ghost" size="sm" className="text-xs font-bold text-blue-600 gap-2">
                View All Departments
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredDepartments.map((dept) => (
                <Card key={dept.id} className="border-slate-100 shadow-sm hover:shadow-md transition-shadow rounded-3xl overflow-hidden group">
                  <CardContent className="p-0 flex">
                    <div className={cn("w-24 flex items-center justify-center shrink-0", dept.color)}>
                      <dept.icon className="h-10 w-10" />
                    </div>
                    <div className="flex-1 p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{dept.name}</h3>
                          <p className="text-xs text-slate-500 font-medium">{dept.lead}</p>
                        </div>
                        <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest border-slate-100">{dept.id}</Badge>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        <div className="flex items-center gap-3 text-xs text-slate-600">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {dept.phone}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-600">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {dept.email}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-600">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {dept.location}
                        </div>
                      </div>
                      <div className="pt-2 flex gap-2">
                        <Button onClick={() => toast.success('Redirecting to official department portal...')} size="sm" variant="outline" className="flex-1 h-9 text-[10px] font-bold uppercase tracking-widest rounded-xl border-slate-100">
                          Website
                        </Button>
                        <Button onClick={() => toast.success('Tactical contact channel opened.')} size="sm" className="flex-1 h-9 text-[10px] font-bold uppercase tracking-widest rounded-xl bg-[#002B5B] hover:bg-[#001F42]">
                          Contact
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Public Resources */}
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Public Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: 'Public Dashboard', icon: Globe },
                { label: 'Official Gazettes', icon: Building2 },
                { label: 'Citizen Charter', icon: Users },
                { label: 'Tender Portal', icon: ExternalLink },
              ].map((item, idx) => (
                <Button key={idx} variant="outline" className="h-16 justify-start gap-4 px-6 rounded-2xl border-slate-100 hover:bg-white hover:shadow-sm transition-all">
                  <item.icon className="h-5 w-5 text-slate-400" />
                  <span className="text-xs font-bold text-slate-700">{item.label}</span>
                </Button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
