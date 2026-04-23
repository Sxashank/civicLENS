import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  FileSignature, 
  ArrowLeft, 
  Info, 
  Target, 
  Users, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';

export function CreatePetition() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const issueId = searchParams.get('issueId');
  const [issue, setIssue] = React.useState<any>(null);

  const [formData, setFormData] = React.useState({
    title: '',
    description: '',
    goal: '500'
  });

  React.useEffect(() => {
    if (issueId) {
      api.get(`/issues/${issueId}`).then(res => {
        setIssue(res.data.issue);
        setFormData(prev => ({ ...prev, title: `Permanent Solution for ${res.data.issue.title}` }));
      }).catch(console.error);
    }
  }, [issueId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/petitions', { ...formData, issue_id: issueId });
      toast.success('Petition created successfully!');
      navigate('/petitions');
    } catch (error) {
      console.error(error);
      toast.error('Failed to create petition');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-slate-500">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-slate-900">Initiate Community Petition</h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
                <CardHeader className="bg-[#002B5B] text-white p-8">
                  <div className="flex items-center gap-3 mb-2">
                    <FileSignature className="h-6 w-6 text-blue-400" />
                    <CardTitle className="text-2xl font-bold">Community Escalation Form</CardTitle>
                  </div>
                  <CardDescription className="text-blue-100/70">
                    Use this form to demand structural changes for recurring municipal failures.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-8">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Petition Title</label>
                      <Input 
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        placeholder="e.g., Full Resurfacing of Main Street"
                        className="h-12 rounded-xl border-slate-200 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">The Problem (Why is this recurring?)</label>
                      <Textarea 
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Describe the history of the issue and why current repairs are failing..."
                        className="min-h-[200px] rounded-xl border-slate-200 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Signature Goal</label>
                        <div className="relative">
                          <Target className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input 
                            type="number"
                            value={formData.goal}
                            onChange={(e) => setFormData({...formData, goal: e.target.value})}
                            className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Verification Level</label>
                        <div className="h-12 flex items-center px-4 bg-slate-50 rounded-xl border border-slate-100 text-xs font-bold text-slate-600 gap-2">
                          <ShieldCheck className="h-4 w-4 text-green-600" />
                          Verified Residents Only
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <Button type="submit" className="w-full h-14 bg-[#002B5B] hover:bg-[#001F42] text-white rounded-2xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-blue-900/20">
                        Launch Petition
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-orange-50">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-orange-600 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Recurrence Context
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {issue ? (
                  <>
                    <div className="p-4 bg-white rounded-xl border border-orange-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Linked Issue</p>
                      <p className="text-sm font-bold text-slate-900">{issue.title}</p>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Severity: {issue.ml_severity_score}/100</p>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Petitions linked to recurring issues are prioritized by the City Council. 
                      Reaching your signature goal will trigger a mandatory structural review.
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-600">
                    You are starting a general community petition. These require more signatures to reach the council agenda.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Petition Rules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { icon: Users, text: "Requires verified citizen status" },
                  { icon: Info, text: "Must be related to municipal services" },
                  { icon: ShieldCheck, text: "AI-moderated for civil discourse" }
                ].map((rule, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center">
                      <rule.icon className="h-4 w-4 text-slate-400" />
                    </div>
                    <span className="text-xs font-medium text-slate-600">{rule.text}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
