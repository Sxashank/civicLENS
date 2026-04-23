import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Plus, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Bell, 
  BarChart3, 
  Users,
  Shield,
  Search,
  HelpCircle,
  Archive,
  Briefcase,
  Map as MapIcon,
  User,
  FileSignature
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

export function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const isNavAdmin = isAdmin;

  const navItems = isNavAdmin ? [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Dispatch', path: '/admin/dispatch', icon: MapIcon },
    { name: 'Assets', path: '/admin/assets', icon: Building2 },
    { name: 'Field Units', path: '/admin/workforce', icon: Users },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  ] : [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Reports', path: '/my-reports', icon: Briefcase },
    { name: 'Report Issue', path: '/report', icon: Plus },
    { name: 'My Profile', path: '/profile', icon: User },
    { name: 'Directory', path: '/directory', icon: Users },
    { name: 'Petitions', path: '/petitions', icon: FileSignature },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-[#002B5B]" />
          <span className="font-bold text-slate-900">CivicLens</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={cn(
        "fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-slate-200 z-50 transition-transform duration-300 md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#002B5B] rounded-lg flex items-center justify-center">
                <Shield className="text-white h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 leading-none">CivicLens</h2>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                  {isNavAdmin ? "Tactical Admin" : "Citizen Portal"}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200",
                  isActive(item.path) 
                    ? "bg-blue-50 text-blue-600 font-semibold shadow-sm border border-blue-100" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive(item.path) ? "text-blue-600" : "text-slate-400")} />
                {item.name}
              </Link>
            ))}

            {isNavAdmin && (
              <div className="pt-4 mt-4 border-t border-slate-100">
                <Button className="w-full justify-start gap-3 bg-[#002B5B] hover:bg-[#001F42] text-white rounded-xl h-11">
                  <Plus className="h-5 w-5" />
                  Create Work Order
                </Button>
              </div>
            )}
          </nav>

          {/* Bottom Section */}
          <div className="p-4 border-t border-slate-100 space-y-1">
            <Link to="/support" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-50">
              <HelpCircle className="h-5 w-5 text-slate-400" />
              Support
            </Link>
            <Link to="/admin/archive" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-50">
              <Archive className="h-5 w-5 text-slate-400" />
              Archive
            </Link>
            
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-3 px-2 mb-4">
                <Avatar className="h-9 w-9 border border-slate-200">
                  <AvatarImage src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} />
                  <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                <LogOut className="h-5 w-5" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
