import * as React from 'react';
import { 
  User, 
  Mail, 
  Shield, 
  Bell, 
  Globe, 
  Camera, 
  Lock, 
  Smartphone, 
  MapPin, 
  Award, 
  History,
  Settings,
  ArrowRight,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export function Profile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = React.useState(false);
  const [formData, setFormData] = React.useState({
    name: user?.name,
    email: user?.email,
    location: user?.location || 'Central District'
  });

  if (!user) return null;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      {/* Top Header Bar */}
      <header className="h-16 border-b border-slate-100 flex items-center justify-between px-8 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Account Intelligence</h1>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 gap-1.5 py-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
            Verified Citizen
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-slate-500">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-500">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Profile Hero */}
          <div className="relative rounded-[2rem] overflow-hidden bg-[#002B5B] p-8 md:p-12 text-white shadow-2xl">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <Shield className="h-48 w-48" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="relative">
                <Avatar className="h-32 w-32 border-4 border-white/20 shadow-2xl">
                  <AvatarImage src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} />
                  <AvatarFallback className="text-4xl bg-blue-900 text-white">{user?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <button onClick={() => toast.success('Select a new tactical identity image.')} className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg text-slate-900 hover:scale-110 transition-transform">
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <div className="text-center md:text-left space-y-2">
                <h2 className="text-3xl font-bold">{user?.name}</h2>
                <p className="text-blue-200 font-medium">{user?.email}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
                  <Badge className="bg-white/10 hover:bg-white/20 border-none text-white gap-1.5 py-1 px-3">
                    <Award className="h-3.5 w-3.5 text-yellow-400" />
                    Gold Contributor
                  </Badge>
                  <Badge className="bg-white/10 hover:bg-white/20 border-none text-white gap-1.5 py-1 px-3">
                    <Zap className="h-3.5 w-3.5 text-blue-400" />
                    942 Trust Score
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Settings */}
            <div className="lg:col-span-2 space-y-8">
              <Card className="border-slate-100 shadow-sm rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-lg font-bold">Personal Information</CardTitle>
                  <CardDescription>Official data synced with national identity systems.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-slate-400">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input id="name" defaultValue={user?.name} className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input id="email" defaultValue={user?.email} className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-widest text-slate-400">Mobile Number</Label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input id="phone" defaultValue="+91 98765 43210" className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-xs font-bold uppercase tracking-widest text-slate-400">Primary Sector</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input id="location" defaultValue="Sector 12, New Delhi" className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button onClick={() => toast.success('Profile synchronization complete.')} className="bg-[#002B5B] hover:bg-[#001F42] rounded-xl px-8 font-bold text-xs uppercase tracking-widest">
                      Update Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-100 shadow-sm rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-lg font-bold">Security & Access</CardTitle>
                  <CardDescription>Manage your tactical access credentials.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button onClick={() => toast.success('Security PIN update requested.')} variant="outline" className="h-16 justify-between px-6 rounded-2xl border-slate-100 hover:bg-slate-50 group">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                          <Lock className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold text-slate-900">Change PIN</p>
                          <p className="text-[10px] text-slate-500">Last changed 3 months ago</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-300 group-hover:translate-x-1 transition-transform" />
                    </Button>

                    <Button onClick={() => toast.success('2FA reconfiguration initialized.')} variant="outline" className="h-16 justify-between px-6 rounded-2xl border-slate-100 hover:bg-slate-50 group">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-purple-50 rounded-lg group-hover:bg-purple-100 transition-colors">
                          <Shield className="h-5 w-5 text-purple-600" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold text-slate-900">Two-Factor Auth</p>
                          <p className="text-[10px] text-green-600 font-bold uppercase tracking-widest">Active</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-300 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Stats & Badges */}
            <div className="space-y-8">
              <Card className="border-none shadow-xl bg-slate-900 text-white rounded-3xl overflow-hidden">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">Contribution Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                        <History className="h-5 w-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-xl font-bold">124</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Reports Filed</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-green-400">92%</p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Accuracy</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      <span>Progress to Platinum</span>
                      <span>84%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: '84%' }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Tactical Badges</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Night Watch", icon: "🌙", color: "bg-indigo-50" },
                    { label: "Eco Warrior", icon: "🌱", color: "bg-green-50" },
                    { label: "Fast Responder", icon: "⚡", color: "bg-yellow-50" },
                    { label: "Civic Leader", icon: "🏛️", color: "bg-blue-50" },
                  ].map((badge, idx) => (
                    <Card key={idx} className={cn("border-none shadow-sm flex flex-col items-center justify-center p-4 rounded-2xl", badge.color)}>
                      <span className="text-2xl mb-2">{badge.icon}</span>
                      <span className="text-[10px] font-bold text-slate-900 uppercase tracking-tight">{badge.label}</span>
                    </Card>
                  ))}
                </div>
              </div>

              <Card className="border-slate-100 shadow-sm rounded-3xl bg-slate-50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-400">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { text: "Report #992 verified", time: "2h ago" },
                    { text: "Earned 'Civic Leader' badge", time: "1d ago" },
                    { text: "Commented on Sector 4 leak", time: "3d ago" },
                  ].map((act, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                        <span className="text-slate-700 font-medium">{act.text}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold">{act.time}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
