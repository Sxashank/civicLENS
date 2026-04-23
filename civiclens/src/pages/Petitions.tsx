import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileSignature, 
  Search, 
  Filter, 
  ThumbsUp, 
  Users, 
  Clock, 
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import api from '@/lib/api';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

import { useParams } from 'react-router-dom';

export function Petitions() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = React.useState('');

  const [petitions, setPetitions] = React.useState<any[]>([]);

  React.useEffect(() => {
    api.get('/petitions').then(res => setPetitions(res.data.petitions || [])).catch(console.error);
  }, []);

  const selectedPetition = id ? petitions.find(p => p.id === id) : null;

  if (selectedPetition) {
    return (
      <div className="flex flex-col h-screen bg-slate-50">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/petitions')} className="text-slate-500">
              <ArrowRight className="h-5 w-5 rotate-180" />
            </Button>
            <h1 className="text-xl font-bold text-slate-900">Petition Details</h1>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden">
              <CardHeader className="bg-[#002B5B] text-white p-12">
                <div className="flex justify-between items-start mb-6">
                  <Badge className="bg-green-500 text-white border-none text-xs font-bold uppercase tracking-widest px-3 py-1">
                    {selectedPetition.status}
                  </Badge>
                  <span className="text-xs font-bold text-blue-300 uppercase tracking-widest">
                    Started {new Date(selectedPetition.created_at).toLocaleDateString()}
                  </span>
                </div>
                <CardTitle className="text-4xl font-bold mb-4">{selectedPetition.title}</CardTitle>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-white/20">
                    <AvatarFallback className="bg-blue-800 text-white">{selectedPetition.creator_name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold">Initiated by {selectedPetition.creator_name}</p>
                    <p className="text-xs text-blue-300">Verified Citizen • Sector 12</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-12 space-y-12">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">The Demand</h3>
                  <p className="text-lg text-slate-700 leading-relaxed">
                    {selectedPetition.description}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 space-y-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-3xl font-black text-slate-900">{selectedPetition.signatures}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Signatures</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black text-slate-900">{selectedPetition.goal}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Goal for Council Review</p>
                    </div>
                  </div>
                  <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full shadow-lg shadow-blue-600/20" 
                      style={{ width: `${(selectedPetition.signatures / selectedPetition.goal) * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-center pt-4">
                    <Button onClick={() => {
                      api.patch(`/petitions/${selectedPetition.id}/sign`).then(() => {
                        setPetitions(petitions.map(p => p.id === selectedPetition.id ? { ...p, signatures: p.signatures + 1 } : p));
                      });
                    }} className="h-16 px-12 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm uppercase tracking-[0.2em] shadow-xl shadow-blue-600/20 gap-3">
                      <ThumbsUp className="h-5 w-5" />
                      Sign This Petition
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-white border border-slate-100 rounded-2xl flex flex-col items-center text-center space-y-2">
                    <Users className="h-6 w-6 text-blue-500" />
                    <p className="text-xs font-bold text-slate-900">Community Support</p>
                    <p className="text-[10px] text-slate-500">High local engagement detected</p>
                  </div>
                  <div className="p-6 bg-white border border-slate-100 rounded-2xl flex flex-col items-center text-center space-y-2">
                    <Clock className="h-6 w-6 text-orange-500" />
                    <p className="text-xs font-bold text-slate-900">Time Remaining</p>
                    <p className="text-[10px] text-slate-500">14 days until submission</p>
                  </div>
                  <div className="p-6 bg-white border border-slate-100 rounded-2xl flex flex-col items-center text-center space-y-2">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                    <p className="text-xs font-bold text-slate-900">Verification</p>
                    <p className="text-[10px] text-slate-500">100% Resident verified</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Community Petitions</h1>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">
            Civic Action Hub
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search petitions..." 
              className="pl-10 h-9 w-64 bg-slate-50 border-slate-200 rounded-lg text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => navigate('/petitions/create')} className="bg-[#002B5B] hover:bg-[#001F42] gap-2 h-9 rounded-lg text-xs font-bold uppercase tracking-widest">
            <FileSignature className="h-4 w-4" />
            Start Petition
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Hero Section */}
          <div className="bg-[#002B5B] rounded-[2rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-blue-900/20">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <FileSignature className="h-64 w-64" />
            </div>
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl font-bold mb-4">Direct Civic Action</h2>
              <p className="text-blue-100/80 text-lg leading-relaxed mb-8">
                Petitions allow citizens to demand permanent solutions for recurring issues. 
                Reaching the signature goal triggers a mandatory review by the City Council.
              </p>
              <div className="flex gap-8">
                <div>
                  <p className="text-3xl font-bold">12</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300">Active Petitions</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">4.2k</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300">Total Signatures</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">08</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300">Council Reviews</p>
                </div>
              </div>
            </div>
          </div>

          {/* Petitions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {petitions.filter(p => 
              p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
              p.description?.toLowerCase().includes(searchQuery.toLowerCase())
            ).map((petition, idx) => (
              <motion.div
                key={petition.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="border-none shadow-sm hover:shadow-md transition-shadow rounded-3xl overflow-hidden group">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-4">
                      <Badge className={cn(
                        "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5",
                        petition.status === 'active' ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"
                      )}>
                        {petition.status}
                      </Badge>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(petition.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {petition.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">
                      {petition.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex justify-between items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Progress</span>
                        <span className="text-sm font-bold text-slate-900">{petition.signatures} / {petition.goal}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full transition-all duration-1000" 
                          style={{ width: `${(petition.signatures / petition.goal) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                          {petition.creator_name?.charAt(0)}
                        </div>
                        <span className="text-xs font-medium text-slate-600">By {petition.creator_name}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        className="gap-2 text-blue-600 font-bold text-xs uppercase tracking-widest hover:bg-blue-50"
                        onClick={() => navigate(`/petitions/${petition.id}`)}
                      >
                        View Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
