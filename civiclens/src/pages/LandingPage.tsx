import * as React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Globe, Smartphone, UserCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';

export function LandingPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleLogin = (role: 'citizen' | 'admin') => {
    navigate('/login', { state: { role } });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Pane - Branding & Info */}
      <div className="md:w-1/2 bg-[#002B5B] text-white p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <Shield className="text-[#002B5B] h-6 w-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">CivicLens India</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Secure Governance for every Citizen.
            </h1>
            <p className="text-blue-100 text-lg max-w-md mb-12">
              Access municipal services, monitor transparency, and participate in civic growth through our unified national portal.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="mt-1 p-2 bg-blue-900/50 rounded-lg">
                  <UserCheck className="h-5 w-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-semibold">Official Access</h3>
                  <p className="text-sm text-blue-200">Verified through Aadhaar and Government ID systems.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1 p-2 bg-blue-900/50 rounded-lg">
                  <Lock className="h-5 w-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-semibold">Data Privacy</h3>
                  <p className="text-sm text-blue-200">Encrypted transmission following national standards.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 pt-12 flex items-center justify-between text-xs text-blue-300">
          <div className="flex gap-4">
            <Globe className="h-4 w-4" />
            <span>VER. 2.4.0-IND</span>
          </div>
          <div className="flex gap-4">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>

        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
      </div>

      {/* Right Pane - Login Form */}
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-center items-center bg-slate-50">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-100"
        >
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
            <p className="text-slate-500 text-sm">Select your portal access level to continue</p>
          </div>

          <Tabs defaultValue="citizen" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 p-1 bg-slate-100 rounded-xl">
              <TabsTrigger value="citizen" className="rounded-lg py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Citizen Access
              </TabsTrigger>
              <TabsTrigger value="admin" className="rounded-lg py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Officer/Admin
              </TabsTrigger>
            </TabsList>

            <TabsContent value="citizen" className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="aadhaar" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Aadhaar Number or Mobile
                </Label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input id="aadhaar" placeholder="XXXX - XXXX - XXXX" className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="pin" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Secure PIN / OTP
                  </Label>
                  <button className="text-[10px] font-bold text-blue-600 uppercase hover:underline">Forgot PIN?</button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input id="pin" type="password" placeholder="••••••" className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="remember" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <label htmlFor="remember" className="text-xs text-slate-600">Remember this device for 30 days</label>
              </div>

              <Button 
                className="w-full h-12 rounded-xl bg-[#002B5B] hover:bg-[#001F42] text-white font-bold tracking-wide transition-all active:scale-[0.98]"
                onClick={() => handleLogin('citizen')}
                disabled={isLoading}
              >
                {isLoading ? "AUTHENTICATING..." : "AUTHENTICATE & SIGN IN"}
              </Button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-slate-500 font-medium">Alternative Methods</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-12 rounded-xl border-slate-200 hover:bg-slate-50 gap-2">
                  <div className="w-5 h-5 bg-blue-100 rounded flex items-center justify-center text-[10px] font-bold text-blue-700">DL</div>
                  DigiLocker
                </Button>
                <Button variant="outline" className="h-12 rounded-xl border-slate-200 hover:bg-slate-50 gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded flex items-center justify-center text-[10px] font-bold text-green-700">mP</div>
                  mParivahan
                </Button>
              </div>

              <p className="text-center text-xs text-slate-500 mt-8">
                New to CivicLens? <button className="text-blue-600 font-bold hover:underline">Register Citizen Account</button>
              </p>
            </TabsContent>

            <TabsContent value="admin" className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="admin-id" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Officer ID / Email
                </Label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input id="admin-id" placeholder="OFF-XXXX-XXXX" className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-pass" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input id="admin-pass" type="password" placeholder="••••••••" className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-blue-500" />
                </div>
              </div>

              <Button 
                className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black text-white font-bold tracking-wide transition-all active:scale-[0.98]"
                onClick={() => handleLogin('admin')}
                disabled={isLoading}
              >
                {isLoading ? "VERIFYING CREDENTIALS..." : "ADMINISTRATOR LOGIN"}
              </Button>
            </TabsContent>
          </Tabs>
        </motion.div>

        <div className="mt-12 flex items-center gap-6">
          <div className="flex items-center gap-2 p-2 bg-white border border-slate-200 rounded-lg shadow-sm">
            <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
              <Shield className="h-3 w-3 text-white" />
            </div>
            <div className="text-[10px]">
              <p className="font-bold text-slate-900 uppercase">Official Portal</p>
              <p className="text-slate-500">gov.in | SSL Secured</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
