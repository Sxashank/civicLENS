import * as React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  User,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  History,
  Send,
  Shield,
  Zap,
  TrendingUp,
  Share2,
  MoreVertical,
  Navigation,
  Calendar,
  Flag,
  MoreHorizontal,
  Briefcase,
  Users,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IssueStatus, IssuePriority, Petition } from '@/types';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { 
  FileSignature, 
  ThumbsUp, 
  AlertTriangle 
} from 'lucide-react';

export function IssueDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [comment, setComment] = React.useState('');
  const [issue, setIssue] = React.useState<any>(null);
  const [logs, setLogs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [verifyFile, setVerifyFile] = React.useState<File | null>(null);
  const [petitions, setPetitions] = React.useState<any[]>([]);
  const [aiRecommendation, setAiRecommendation] = React.useState<any>(null);

  React.useEffect(() => {
    api.get('/petitions').then(res => setPetitions(res.data.petitions || [])).catch(console.error);
    api.get(`/issues/${id}`)
      .then(res => {
        setIssue(res.data.issue);
        setLogs(res.data.logs || []);
        
        // Fetch AI recommendation if admin and pending
        if (res.data.issue.status === 'Pending') {
          console.log('[Frontend] Fetching AI Dispatch Recommendation for issue:', id);
          api.get(`/issues/${id}/recommend-worker`)
            .then(rec => {
              console.log('[Frontend] Received Recommendation:', rec.data);
              setAiRecommendation(rec.data);
            })
            .catch(err => console.warn('AI Recommendation service offline', err));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleAssignWorker = async (workerId: string) => {
    try {
      await api.patch(`/issues/${id}/status`, { 
        status: 'In Progress', 
        assigned_leader_id: workerId,
        notes: 'Assigned via AI Recommendation Engine'
      });
      toast.success('Worker assigned and dispatch initiated!');
      window.location.reload();
    } catch (err) {
      toast.error('Failed to assign worker');
    }
  };

  const assignedWorker = issue?.assigned_leader_id ? { 
    name: issue.leader_name || 'Worker', 
    type: issue.trade_type || 'Response', 
    phone: issue.leader_phone,
    experience: issue.experience_years,
    specialization: issue.specialization,
    success: issue.success_rate
  } : null;
  const existingPetition = petitions.find(p => p.issue_id === issue?.id);

  const handleUpvote = async () => {
    try {
      const formData = new FormData();
      if (verifyFile) formData.append('image', verifyFile);
      const res = await api.post(`/issues/${id}/upvote`, formData);
      toast.success(res.data.message || 'Issue verified and upvoted!');
      setIssue({ ...issue, upvote_count: res.data.newUpvotes, escalation_level: res.data.newPriority });
      setVerifyFile(null);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to verify issue');
    }
  };

  const handlePostComment = async () => {
    try {
      const res = await api.post(`/issues/${id}/logs`, { notes: comment });
      toast.success('Tactical update posted!');
      setLogs(res.data.logs);
      setComment('');
    } catch (err: any) {
      toast.error('Failed to post update');
    }
  };

  const [adminCategory, setAdminCategory] = React.useState('');
  
  const handleClassify = async () => {
    if (!adminCategory) return toast.error('Please specify a category');
    try {
      await api.patch(`/issues/${id}/classify`, { category: adminCategory, status: 'Pending' });
      toast.success('Issue successfully classified and unblocked!');
      window.location.reload();
    } catch (err: any) {
      toast.error('Failed to classify issue');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  if (!issue) {
    return (
      <div className="container mx-auto py-20 px-4 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="h-10 w-10 text-slate-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-slate-900">Issue Not Found</h1>
        <p className="text-slate-500 mb-8">The requested tactical report does not exist or has been archived.</p>
        <Button onClick={() => navigate('/dashboard')} className="bg-[#002B5B] hover:bg-[#001F42]">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    const styles: Record<string, string> = {
      pending: 'bg-slate-100 text-slate-700 border-slate-200',
      'auto-verified': 'bg-purple-100 text-purple-700 border-purple-200',
      'admin review': 'bg-red-100 text-red-700 border-red-200',
      assigned: 'bg-orange-100 text-orange-700 border-orange-200',
      'in progress': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'in-progress': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      resolved: 'bg-green-100 text-green-700 border-green-200',
      completed: 'bg-green-100 text-green-700 border-green-200',
    };
    return <Badge variant="outline" className={cn("capitalize font-bold text-[10px] tracking-wider", styles[s] || "bg-slate-100")}>{status}</Badge>;
  };

  const getPriorityBadge = (priority: IssuePriority) => {
    const styles = {
      low: 'bg-slate-100 text-slate-600',
      medium: 'bg-blue-50 text-blue-600',
      high: 'bg-orange-50 text-orange-600',
      urgent: 'bg-red-50 text-red-600 border-red-100',
    };
    return <Badge variant="secondary" className={cn("capitalize font-bold text-[10px] tracking-wider", styles[priority])}>{priority} Priority</Badge>;
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      {/* Top Header Bar */}
      <header className="h-16 border-b border-slate-100 flex items-center justify-between px-8 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-slate-500">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold text-slate-900">Tactical Report #{issue.id.split('-')[1]}</h1>
            <div className="h-4 w-px bg-slate-200"></div>
            {getStatusBadge(issue.status)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 rounded-lg border-slate-200 text-xs font-bold print:hidden" 
            onClick={() => window.print()}
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-lg border-slate-200 text-xs font-bold print:hidden" onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied to clipboard!'); }}>
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-slate-200" onClick={() => toast('More options coming soon...', { icon: '⚙️' })}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {getPriorityBadge(issue.ml_severity_score >= 70 ? 'urgent' : issue.ml_severity_score >= 40 ? 'medium' : 'low')}
                <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-slate-100">
                  {issue.category}
                </Badge>
              </div>
              <h2 className="text-4xl font-bold text-slate-900 leading-tight">{issue.title}</h2>
              <div className="flex flex-wrap gap-6 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">{issue.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>Reported {new Date(issue.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-400" />
                  <span>By {issue.reporter_name}</span>
                  <Badge variant="secondary" className="bg-green-50 text-green-700 text-[8px] h-4 px-1 font-bold">
                    Trust: {issue.reporter_trust || 0}
                  </Badge>
                </div>
              </div>
            </div>

            {/* AI Intelligence Panel */}
            <Card className="bg-slate-900 text-white border-none shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Shield className="h-32 w-32" />
              </div>
              <CardHeader className="pb-4 relative z-10">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-blue-400 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Autonomous Intelligence Analysis
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Cross-Modal Verification</p>
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          !issue.mismatch_detected ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400 font-bold"
                        )}>
                          {!issue.mismatch_detected ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                        </div>
                        <div>
                          <p className={cn("text-sm font-bold", issue.mismatch_detected && "text-red-400")}>
                            {issue.mismatch_detected ? "Category Mismatch Detected" : "Visual Integrity Confirmed"}
                          </p>
                          <p className="text-[10px] text-slate-400">Match Prob: {Math.round((issue.match_probability || 0) * 100)}% • AI: {issue.ml_category}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Temporal Pattern</p>
                      <p className="text-sm font-medium text-slate-200">Severity Score: {issue.ml_severity_score}</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Evolution Prediction</p>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
                          <TrendingUp className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">Based on historical sector data</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">AI Notes</p>
                      <p className="text-sm font-medium text-slate-200">{issue.ml_notes}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recurrence Warning & Petition */}
            {issue.recurrenceCount && issue.recurrenceCount > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-orange-50 border border-orange-200 rounded-3xl p-8 space-y-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Chronic Recurrence Detected</h3>
                    <p className="text-sm text-slate-600 mt-1">
                      This issue has been reported and "fixed" <span className="font-bold text-orange-700">{issue.recurrenceCount} times</span> in the last 90 days. 
                      Standard repairs may be insufficient.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  {existingPetition ? (
                    <div className="flex-1 bg-white rounded-2xl p-6 border border-orange-100 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-1">Active Community Petition</p>
                        <h4 className="text-sm font-bold text-slate-900">{existingPetition.title}</h4>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-orange-500" style={{ width: `${(existingPetition.signatures / existingPetition.goal) * 100}%` }}></div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500">{existingPetition.signatures}/{existingPetition.goal} Signatures</span>
                        </div>
                      </div>
                      <Button onClick={() => navigate(`/petitions/${existingPetition.id}`)} className="bg-orange-600 hover:bg-orange-700 gap-2 rounded-xl text-xs font-bold uppercase tracking-widest">
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Sign Petition
                      </Button>
                    </div>
                  ) : (
                    <div className="flex-1 bg-white rounded-2xl p-6 border border-orange-100 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">Escalate to Community Petition</h4>
                        <p className="text-[10px] text-slate-500 mt-1">Demand a permanent structural solution from the city council.</p>
                      </div>
                      <Button onClick={() => navigate(`/petitions/create?issueId=${issue.id}`)} className="bg-[#002B5B] hover:bg-[#001F42] gap-2 rounded-xl text-xs font-bold uppercase tracking-widest">
                        <FileSignature className="h-3.5 w-3.5" />
                        Start Petition
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            <Card className="border-none shadow-xl">
              <CardHeader className="bg-slate-50 border-b border-slate-100 p-6 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-500">Community Consensus</CardTitle>
                <Badge variant="outline" className="font-bold text-blue-600 bg-blue-50 border-none px-3 py-1 text-sm">
                  {issue.upvote_count || 1} Confirmations
                </Badge>
              </CardHeader>
              <CardContent className="p-6">
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
                  <h4 className="text-sm font-bold text-blue-900 mb-2">Verify this Issue</h4>
                  <p className="text-xs text-blue-700 mb-4">Upload a recent photo to corroborate this report and increase its priority. Warning: SPAM detection is active.</p>
                  
                  <div className="space-y-4">
                    <Input type="file" accept="image/*" onChange={(e) => setVerifyFile(e.target.files?.[0] || null)} className="bg-white" />
                    <Button onClick={handleUpvote} className="w-full bg-blue-600 hover:bg-blue-700 gap-2 font-bold uppercase tracking-widest text-xs">
                      <CheckCircle2 className="h-4 w-4" />
                      Verify & Upvote
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Evidence & Description */}
            <div className="space-y-6">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Evidence & Context</h3>
              <div className="rounded-3xl overflow-hidden border border-slate-100 shadow-xl bg-slate-50">
                <img
                  src={issue.image_path ? `http://localhost:5001/uploads/${issue.image_path}` : "https://picsum.photos/seed/pothole/800/600"}
                  alt={issue.title}
                  className="w-full h-auto max-h-[600px] object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {issue.description}
                </p>
              </div>
            </div>

            {/* Intelligence Feed */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Intelligence Feed / Audit Logs</h3>
                <Badge variant="secondary" className="bg-slate-100 text-slate-500 text-[10px]">{logs.length} Updates</Badge>
              </div>

              <div className="space-y-4">
                {logs.map((log, idx) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex gap-4 p-6 rounded-2xl bg-white border border-slate-100 shadow-sm"
                  >
                    <Avatar className="h-10 w-10 shrink-0 border border-slate-100">
                      <AvatarFallback>{log.actor_name?.charAt(0) || 'S'}</AvatarFallback>
                    </Avatar>
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{log.actor_name || 'System'}</span>
                          <Badge className="bg-blue-600 text-[8px] h-4 px-1.5 font-bold uppercase">{log.action}</Badge>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{log.notes}</p>
                    </div>
                  </motion.div>
                ))}

                <div className="flex gap-4 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <Avatar className="h-10 w-10 shrink-0 border border-white shadow-sm">
                    <AvatarImage src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} />
                    <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-4">
                    <Textarea
                      placeholder="Add a tactical update or comment..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="min-h-[100px] rounded-xl border-slate-200 focus:ring-blue-500 bg-white"
                    />
                    <div className="flex justify-end">
                      <Button 
                        disabled={!comment.trim()} 
                        onClick={handlePostComment}
                        className="gap-2 bg-[#002B5B] hover:bg-[#001F42] rounded-xl px-6 font-bold text-xs uppercase tracking-widest"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Post Update
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Admin Classification Review */}
            {(user.role === 'admin' || user.role === 'cityhead') && issue.status === 'Admin Review' && (
              <Card className="border-red-200 shadow-lg bg-red-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <AlertTriangle className="h-16 w-16 text-red-600" />
                </div>
                <CardHeader className="pb-4">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-red-700 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    Admin Classification Required
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 relative z-10">
                  <p className="text-xs text-red-600 font-medium">
                    The AI detected a mismatch between the uploaded image and the description. Please classify the issue manually.
                  </p>
                  <select 
                    value={adminCategory} 
                    onChange={(e) => setAdminCategory(e.target.value)}
                    className="w-full text-sm p-3 rounded-xl border-red-200 bg-white text-slate-700 focus:ring-red-500 outline-none"
                  >
                    <option value="">Select accurate category...</option>
                    <option value="Pothole">Pothole</option>
                    <option value="Streetlight Issue">Streetlight Issue</option>
                    <option value="Water Leak">Water Leak</option>
                    <option value="Sanitation/Trash">Sanitation/Trash</option>
                    <option value="Vandalism">Vandalism</option>
                    <option value="Other">Other</option>
                  </select>
                  <Button 
                    onClick={handleClassify}
                    className="w-full h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest shadow-xl shadow-red-200"
                  >
                    Confirm Classification
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* AI Recommendation (Admin Only) */}
            {aiRecommendation && issue.status === 'Pending' && (
              <Card className="border-blue-200 shadow-lg bg-blue-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Zap className="h-16 w-16 text-blue-600" />
                </div>
                <CardHeader className="pb-4">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-[#002B5B] flex items-center gap-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    Civic Intelligence Match
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4 p-3 bg-white rounded-2xl shadow-sm border border-blue-100">
                    <Avatar className="h-12 w-12 border-2 border-blue-50 shadow-sm">
                      <AvatarFallback>{aiRecommendation.worker?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-bold text-[#002B5B]">{aiRecommendation.worker?.name}</p>
                      <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                        {aiRecommendation.worker?.experience_years}yr Exp • {aiRecommendation.worker?.specialization}
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-white/50 rounded-xl border border-blue-100 space-y-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">AI Reasoning</p>
                    <p className="text-xs text-slate-700 leading-relaxed italic">
                      "{aiRecommendation.recommendation.reasoning}"
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-blue-100">
                       <span className="text-[10px] font-bold text-slate-400">Match Confidence</span>
                       <span className="text-sm font-bold text-blue-600">{Math.round(aiRecommendation.recommendation.confidence * 100)}%</span>
                    </div>
                  </div>

                  <Button 
                    onClick={() => handleAssignWorker(aiRecommendation.worker?.id)}
                    className="w-full h-11 rounded-xl bg-[#002B5B] hover:bg-[#001F42] text-white font-bold text-xs uppercase tracking-widest shadow-xl shadow-blue-200"
                  >
                    Confirm Dispatch
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Workforce Assignment (Existing) */}
            {assignedWorker && (
              <Card className="border-none shadow-xl bg-blue-50/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Briefcase className="h-16 w-16 text-blue-600" />
                </div>
                <CardHeader className="pb-4">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-blue-600 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Assigned Workforce
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                      <AvatarFallback>{assignedWorker.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{assignedWorker.name}</p>
                      <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{assignedWorker.type} Unit</p>
                    </div>
                  </div>
                  <div className="space-y-3 pt-4 border-t border-blue-100">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-slate-400 uppercase">Experience</span>
                      <span className="font-bold text-slate-900">{assignedWorker.experience || 0} Years</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-slate-400 uppercase">Specialization</span>
                      <span className="font-bold text-blue-600">{assignedWorker.specialization || 'General Response'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Efficiency</span>
                      <Badge variant="outline" className="bg-green-50 text-green-600 border-green-100 text-[10px] font-bold">{Math.round((assignedWorker.success || 0.85) * 100)}% Rating</Badge>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full h-11 rounded-xl border-blue-200 text-blue-600 font-bold text-xs uppercase tracking-widest hover:bg-blue-100 flex items-center justify-center gap-2">
                    Contact Unit: {assignedWorker.phone || 'Unavailable'}
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card className="border-slate-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Status Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-8 relative">
                  <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-100"></div>
                  
                  <div className="relative pl-8 space-y-1">
                    <div className="absolute left-0 top-1 h-4 w-4 rounded-full bg-blue-600 border-4 border-white shadow-sm z-10"></div>
                    <p className="text-sm font-bold text-slate-900">Issue Reported</p>
                    <p className="text-[10px] text-slate-400 font-medium">{new Date(issue.created_at).toLocaleString()}</p>
                  </div>

                  {issue.status !== 'Pending' && (
                    <div className="relative pl-8 space-y-1">
                      <div className="absolute left-0 top-1 h-4 w-4 rounded-full bg-purple-600 border-4 border-white shadow-sm z-10"></div>
                      <p className="text-sm font-bold text-slate-900">AI Verified</p>
                      <p className="text-[10px] text-slate-400 font-medium">Severity Score: {issue.ml_severity_score}</p>
                    </div>
                  )}

                  {issue.assigned_leader_id && (
                    <div className="relative pl-8 space-y-1">
                      <div className="absolute left-0 top-1 h-4 w-4 rounded-full bg-orange-600 border-4 border-white shadow-sm z-10"></div>
                      <p className="text-sm font-bold text-slate-900">Workforce Assigned</p>
                      <p className="text-[10px] text-slate-400 font-medium">Unit {issue.leader_name}</p>
                    </div>
                  )}

                  {issue.status === 'Resolved' && (
                    <div className="relative pl-8 space-y-1">
                      <div className="absolute left-0 top-1 h-4 w-4 rounded-full bg-green-600 border-4 border-white shadow-sm z-10"></div>
                      <p className="text-sm font-bold text-slate-900">Resolution Confirmed</p>
                      <p className="text-[10px] text-slate-400 font-medium">Verified by Sector Command</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Rapid Actions */}
            <Card className="border-slate-100 shadow-sm bg-slate-50">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Rapid Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full h-11 rounded-xl border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest hover:bg-white gap-2">
                  <Flag className="h-3.5 w-3.5" />
                  Flag for Review
                </Button>
                <Button variant="outline" className="w-full h-11 rounded-xl border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest hover:bg-white gap-2">
                  <Navigation className="h-3.5 w-3.5" />
                  Open in Maps
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
