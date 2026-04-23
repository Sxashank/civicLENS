import * as React from 'react';
import { 
  HelpCircle, 
  MessageSquare, 
  Phone, 
  Mail, 
  FileText, 
  Search, 
  ChevronRight, 
  ExternalLink,
  Shield,
  Zap,
  CheckCircle2,
  Info,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const FAQS = [
  { q: "How do I report an emergency?", a: "For immediate life-threatening emergencies, use the red 'Emergency' button or call 101. For infrastructure emergencies, use the 'Submit Tactical Report' and select 'Emergency' urgency." },
  { q: "What is the Trust Score?", a: "The Trust Score is an AI-calculated metric based on the accuracy and verification rate of your previous reports. Higher scores lead to faster dispatch priority." },
  { q: "How can I track my report?", a: "Every report is assigned a unique Tactical ID. You can track real-time progress in your 'Citizen Dashboard' under the 'My Reports' section." },
  { q: "Who handles the repairs?", a: "Reports are automatically routed to the relevant municipal department (e.g., Public Works, Power Grid) based on AI category detection." },
];

export function Support() {
  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-900">Support Center</h1>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">
            24/7 Assistance
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => toast.success('Connecting to Tactical Support Agent...')} className="bg-[#002B5B] hover:bg-[#001F42] gap-2">
            <MessageSquare className="h-4 w-4" />
            Live Chat
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-4 py-8">
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight">How can we help you today?</h2>
            <p className="text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Search our knowledge base or contact our tactical support unit for assistance with reports, account issues, or municipal protocols.
            </p>
            <div className="relative max-w-2xl mx-auto mt-8">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input placeholder="Search for help articles, guides, or protocols..." className="pl-12 h-14 rounded-2xl border-slate-200 shadow-xl shadow-blue-100/20 text-base" />
            </div>
          </div>

          {/* Quick Contact Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Tactical Hotline', value: '+91 11 2345 0000', icon: Phone, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Email Support', value: 'support@civiclens.gov', icon: Mail, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Official Documentation', value: 'View Protocols', icon: FileText, color: 'text-green-600', bg: 'bg-green-50' },
            ].map((item, idx) => (
              <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="p-8 flex flex-col items-center text-center space-y-4">
                  <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform", item.bg)}>
                    <item.icon className={cn("h-8 w-8", item.color)} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{item.label}</p>
                    <p className="text-sm font-bold text-slate-900 mt-1">{item.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQs */}
          <section className="space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Frequently Asked Questions</h3>
            <div className="grid grid-cols-1 gap-4">
              {FAQS.map((faq, idx) => (
                <Card key={idx} className="border-slate-100 shadow-sm hover:border-blue-200 transition-colors cursor-pointer group">
                  <CardContent className="p-6 flex items-start justify-between gap-6">
                    <div className="space-y-2">
                      <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{faq.q}</p>
                      <p className="text-sm text-slate-500 leading-relaxed">{faq.a}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-blue-400 transition-colors shrink-0 mt-1" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Still Need Help? */}
          <Card className="bg-slate-900 text-white border-none shadow-2xl rounded-[2rem] overflow-hidden relative">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <Zap className="h-48 w-48" />
            </div>
            <CardContent className="p-12 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-4 text-center md:text-left">
                <h3 className="text-3xl font-bold">Still need assistance?</h3>
                <p className="text-slate-400 max-w-md">Our tactical support officers are available 24/7 to help you with complex municipal issues.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="outline" onClick={() => toast('Help Center is currently in maintenance mode.', { icon: 'ℹ️' })} className="h-14 px-8 rounded-xl border-white/20 text-white hover:bg-white/10 font-bold text-xs uppercase tracking-widest">
                  Visit Help Center
                </Button>
                <Button onClick={() => toast.success('Ticket creation system initialized.')} className="h-14 px-10 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold text-xs uppercase tracking-widest gap-2">
                  Open Support Ticket
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
